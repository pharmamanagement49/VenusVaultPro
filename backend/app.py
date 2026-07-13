from flask import Flask, request, jsonify, Response, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
import io, random, string, openpyxl, qrcode
import os

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///venus.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'venus-baddi-super-secret-2026'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=8)
db = SQLAlchemy(app)
jwt = JWTManager(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True)
    password = db.Column(db.String(200))
    role = db.Column(db.String(20), default='Operator')
    full_name = db.Column(db.String(100))

class Batch(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    batch_name = db.Column(db.String(100))
    product_name = db.Column(db.String(100))
    quantity = db.Column(db.Integer)
    expiry_date = db.Column(db.String(20))
    status = db.Column(db.String(20), default='Active')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    created_by = db.Column(db.Integer)

class Serial(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batch.id'))
    serial_number = db.Column(db.String(50), unique=True)
    is_printed = db.Column(db.Boolean, default=False)

class AuditLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer)
    action = db.Column(db.String(200))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

def log_action(user_id, action):
    db.session.add(AuditLog(user_id=user_id, action=action))
    db.session.commit()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data.get('username')).first()
    if user and check_password_hash(user.password, data.get('password')):
        token = create_access_token(identity=str(user.id))
        log_action(user.id, f"User {user.username} logged in")
        return jsonify(access_token=token, username=user.username, role=user.role), 200
    return jsonify({"message": "Invalid credentials"}), 401

@app.route('/api/dashboard', methods=['GET'])
@jwt_required()
def dashboard():
    return jsonify({
        "active_batches": Batch.query.filter_by(status='Active').count(),
        "total_batches": Batch.query.count(),
        "serials_generated": Serial.query.count(),
        "total_users": User.query.count()
    }), 200

@app.route('/api/batches', methods=['GET','POST'])
@jwt_required()
def batches():
    user_id = get_jwt_identity()
    if request.method == 'POST':
        data = request.get_json()
        new_batch = Batch(
            batch_name=data['batch_name'],
            product_name=data['product_name'],
            quantity=int(data['quantity']),
            expiry_date=data.get('expiry_date', '2028-12-31'),
            created_by=user_id
        )
        db.session.add(new_batch)
        db.session.commit()
        
        gtin = "08901160012345"
        for i in range(int(data['quantity'])):
            random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=12))
            serial = Serial(batch_id=new_batch.id, serial_number=f"{gtin}{random_part}")
            db.session.add(serial)
        db.session.commit()
        log_action(user_id, f"Created batch {new_batch.batch_name} with {new_batch.quantity} serials")
        return jsonify({"message": "Batch created", "id": new_batch.id}), 201
    
    batches = Batch.query.order_by(Batch.created_at.desc()).all()
    return jsonify([{
        "id": b.id, "batch_name": b.batch_name, "product_name": b.product_name,
        "quantity": b.quantity, "expiry_date": b.expiry_date, "status": b.status
    } for b in batches]), 200

@app.route('/api/batch/<int:id>/export-emvo', methods=['GET'])
@jwt_required()
def export_emvo(id):
    batch = Batch.query.get_or_404(id)
    serials = Serial.query.filter_by(batch_id=id).all()
    xml = f'''<?xml version="1.0" encoding="UTF-8"?>
<ProductPackData xmlns="urn:emvo:pis:system:masterdata:5:0">
    <ProductCode>{batch.product_name}</ProductCode>
    <Batch>{batch.batch_name}</Batch>
    <ExpirationDate>{batch.expiry_date.replace('-', '')}</ExpirationDate>
    <Pack>
        {"".join([f"<SerialNumber>{s.serial_number}</SerialNumber>" for s in serials])}
    </Pack>
</ProductPackData>'''
    return Response(xml, mimetype='text/xml', headers={"Content-Disposition":f"attachment;filename={batch.batch_name}_EMVO.xml"})

@app.route('/api/batch/<int:id>/print', methods=['GET'])
@jwt_required()
def print_batch(id):
    batch = Batch.query.get_or_404(id)
    serials = Serial.query.filter_by(batch_id=id).limit(65).all()
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    x, y = 10*mm, height - 20*mm
    for idx, serial in enumerate(serials):
        if idx > 0 and idx % 5 == 0:
            x = 10*mm
            y -= 50*mm
        if y < 20*mm:
            p.showPage()
            x, y = 10*mm, height - 20*mm
            
        qr = qrcode.make(serial.serial_number)
        qr_path = f"temp_{serial.id}.png"
        qr.save(qr_path)
        p.drawImage(qr_path, x, y-30*mm, 30*mm, 30*mm)
        p.setFont("Helvetica", 6)
        p.drawString(x, y-35*mm, serial.serial_number[:20])
        p.drawString(x, y-38*mm, f"Batch: {batch.batch_name}")
        p.drawString(x, y-41*mm, f"Exp: {batch.expiry_date}")
        x += 40*mm
        os.remove(qr_path)
    
    p.save()
    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name=f'{batch.batch_name}_labels.pdf', mimetype='application/pdf')

@app.route('/api/users', methods=['GET','POST'])
@jwt_required()
def users():
    if request.method == 'POST':
        data = request.get_json()
        new_user = User(
            username=data['username'],
            password=generate_password_hash(data['password']),
            role=data.get('role', 'Operator'),
            full_name=data.get('full_name', '')
        )
        db.session.add(new_user)
        db.session.commit()
        return jsonify({"message": "User created"}), 201
    
    users = User.query.all()
    return jsonify([{"id":u.id,"username":u.username,"role":u.role,"full_name":u.full_name} for u in users]), 200

@app.route('/api/audit', methods=['GET'])
@jwt_required()
def audit():
    logs = AuditLog.query.order_by(AuditLog.timestamp.desc()).limit(100).all()
    return jsonify([{
        "id":l.id,"user_id":l.user_id,"action":l.action,
        "timestamp":l.timestamp.strftime("%Y-%m-%d %H:%M:%S")
    } for l in logs]), 200

def init_db():
    with app.app_context():
        db.create_all()
        if not User.query.filter_by(username='admin').first():
            admin = User(username='admin', password=generate_password_hash('admin123'), role='Admin', full_name='System Admin')
            db.session.add(admin)
            db.session.commit()

if __name__ == '__main__':
    init_db()
    print(">>> Venus Vault Pro v1.0 Running on http://localhost:5001")
    app.run(host='0.0.0.0', port=5001, debug=False)