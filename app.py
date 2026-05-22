import os
import zipfile
import tempfile
from flask import Flask, render_template, request, send_file, jsonify
from werkzeug.utils import secure_filename
from PyPDF2 import PdfMerger
from pdf2docx import Converter

app = Flask(__name__)
# Max upload size (e.g., 50MB)
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/convert', methods=['POST'])
def convert_files():
    if 'pdf_files' not in request.files:
        return jsonify({'error': 'No files provided'}), 400

    files = request.files.getlist('pdf_files')
    if not files or files[0].filename == '':
        return jsonify({'error': 'No selected files'}), 400

    if len(files) > 10:
        return jsonify({'error': 'A maximum of 10 files can be uploaded.'}), 400

    conversion_mode = request.form.get('conversion_mode', 'merge')
    output_name = request.form.get('output_name', '').strip()
    if not output_name:
        output_name = 'Documento_Convertido'
    
    # Ensure safe output name
    output_name = secure_filename(output_name)
    if not output_name:
        output_name = 'Documento'

    # Ensure output name does not end with extension here, we will add it
    if output_name.lower().endswith('.docx'):
        output_name = output_name[:-5]
    if output_name.lower().endswith('.zip'):
        output_name = output_name[:-4]

    temp_dir = tempfile.mkdtemp()
    
    try:
        if conversion_mode == 'merge':
            # Merge logic
            merger = PdfMerger()
            for file in files:
                merger.append(file)
            
            merged_pdf_path = os.path.join(temp_dir, 'merged.pdf')
            merger.write(merged_pdf_path)
            merger.close()
            
            # Convert merged PDF to DOCX
            docx_path = os.path.join(temp_dir, f'{output_name}.docx')
            cv = Converter(merged_pdf_path)
            cv.convert(docx_path, start=0, end=None)
            cv.close()
            
            return send_file(
                docx_path, 
                as_attachment=True, 
                download_name=f'{output_name}.docx',
                mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            )
            
        elif conversion_mode == 'individual':
            if len(files) == 1:
                # Just one file, convert and return DOCX
                file = files[0]
                pdf_path = os.path.join(temp_dir, secure_filename(file.filename))
                file.save(pdf_path)
                
                docx_path = os.path.join(temp_dir, f'{output_name}.docx')
                cv = Converter(pdf_path)
                cv.convert(docx_path, start=0, end=None)
                cv.close()
                
                return send_file(
                    docx_path, 
                    as_attachment=True, 
                    download_name=f'{output_name}.docx',
                    mimetype='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                )
            else:
                # Multiple files, create a ZIP
                zip_filename = f'{output_name}.zip'
                zip_path = os.path.join(temp_dir, zip_filename)
                
                with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                    for i, file in enumerate(files):
                        original_name = secure_filename(file.filename)
                        base_name = os.path.splitext(original_name)[0]
                        if not base_name:
                            base_name = f'file_{i+1}'
                        
                        pdf_path = os.path.join(temp_dir, f'temp_{i}.pdf')
                        file.save(pdf_path)
                        
                        docx_name = f'{base_name}.docx'
                        docx_path = os.path.join(temp_dir, docx_name)
                        
                        cv = Converter(pdf_path)
                        cv.convert(docx_path, start=0, end=None)
                        cv.close()
                        
                        zipf.write(docx_path, arcname=docx_name)
                        
                return send_file(
                    zip_path, 
                    as_attachment=True, 
                    download_name=zip_filename,
                    mimetype='application/zip'
                )
        else:
             return jsonify({'error': 'Invalid conversion mode'}), 400
             
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
