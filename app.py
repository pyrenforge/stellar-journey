from flask import blueprints
from stockFlow.__init__ import create_app

# from flask_restful import Api

# main = blueprints('main', __name__)

# @main.route('/')
# def index():
#     return render_template('index.html')
app = create_app()
# api = Api(app)
print("App initialized:", __name__)
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000,debug=True)