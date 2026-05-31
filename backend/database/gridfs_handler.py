import gridfs
from .connection import db

fs = gridfs.GridFS(db)

def save_file_to_gridfs(file_bytes, filename, content_type):
    file_id = fs.put(file_bytes, filename=filename, content_type=content_type)
    return file_id

def get_file_from_gridfs(file_id):
    return fs.get(file_id)
