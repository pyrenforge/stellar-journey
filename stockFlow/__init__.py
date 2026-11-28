from flask_sqlalchemy import SQLAlchemy 
from flask import Flask
import os
from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()

USER = os.environ["DATABASE_USER"]
PASSWORD = os.environ["DATABASE_PASSWORD"]
SERVER = os.environ["DATABASE_HOST"]
PORT = os.environ["DATABASE_PORT"]
DB_NAME = os.environ["DATABASE_NAME"] 

def create_app():
    app = Flask(__name__)
    # DATABASE_URL=postgresql+psycopg://stock_user:root123@localhost:5432/stockflow_db
    # Either 'SQLALCHEMY_DATABASE_URI' or 'SQLALCHEMY_BINDS' must be set.
    app.config['SQLALCHEMY_DATABASE_URI'] =f'postgresql+psycopg://{USER}:{PASSWORD}@{SERVER}:{PORT}/{DB_NAME}';
    
    db.init_app(app)

    from stockFlow import models
    
    from stockFlow.stockflow import stockflow_bp
    app.register_blueprint(stockflow_bp)


    return app
