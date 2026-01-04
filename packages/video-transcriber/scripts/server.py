#!/usr/bin/env python3
"""
本地转录服务器
启动后可以通过网页上传视频并进行转录
"""

import os
import sys
import json
import uuid
import threading
from pathlib import Path
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import parse_qs, urlparse
import subprocess

# 配置
HOST = "127.0.0.1"
PORT = 8098
UPLOAD_DIR = Path(__file__).parent / "uploads"
OUTPUT_DIR = Path(__file__).parent / "outputs"

# 确保目录存在
UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

# 任务状态存储
tasks = {}


class TranscriptionHandler(SimpleHTTPRequestHandler):
    """处理转录请求的 HTTP 服务器"""

    def do_OPTIONS(self):
        """处理 CORS 预检请求"""
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        """处理 GET 请求"""
        parsed = urlparse(self.path)
        
        if parsed.path == "/api/status":
            # 获取任务状态
            query = parse_qs(parsed.query)
            task_id = query.get("id", [None])[0]
            
            if task_id and task_id in tasks:
                self.send_json_response(tasks[task_id])
            else:
                self.send_json_response({"error": "任务不存在"}, 404)
        
        elif parsed.path == "/api/tasks":
            # 获取所有任务
            self.send_json_response({"tasks": list(tasks.values())})
        
        elif parsed.path.startswith("/api/download/"):
            # 下载结果文件
            task_id = parsed.path.split("/")[-1]
            if task_id in tasks and tasks[task_id].get("status") == "completed":
                output_path = Path(tasks[task_id]["output_path"])
                if output_path.exists():
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Disposition", f'attachment; filename="{output_path.name}"')
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.end_headers()
                    with open(output_path, "rb") as f:
                        self.wfile.write(f.read())
                    return
            self.send_json_response({"error": "文件不存在"}, 404)
        
        elif parsed.path == "/":
            # 返回简单的上传页面
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(self.get_upload_page().encode("utf-8"))
        
        else:
            self.send_json_response({"error": "未知路径"}, 404)

    def do_POST(self):
        """处理 POST 请求"""
        if self.path == "/api/upload":
            try:
                # 读取文件内容
                content_length = int(self.headers.get("Content-Length", 0))
                
                # 解析 multipart/form-data
                content_type = self.headers.get("Content-Type", "")
                
                if "multipart/form-data" in content_type:
                    # 获取 boundary
                    boundary = content_type.split("boundary=")[-1].encode()
                    
                    # 读取整个请求体
                    body = self.rfile.read(content_length)
                    
                    # 解析文件
                    parts = body.split(b"--" + boundary)
                    
                    for part in parts:
                        if b'filename="' in part:
                            # 提取文件名
                            header_end = part.find(b"\r\n\r\n")
                            if header_end == -1:
                                continue
                            
                            header = part[:header_end].decode("utf-8", errors="ignore")
                            file_data = part[header_end + 4:]
                            
                            # 移除尾部的 \r\n
                            if file_data.endswith(b"\r\n"):
                                file_data = file_data[:-2]
                            
                            # 提取原始文件名
                            import re
                            filename_match = re.search(r'filename="([^"]+)"', header)
                            if filename_match:
                                original_filename = filename_match.group(1)
                            else:
                                original_filename = "video.mp4"
                            
                            # 生成任务 ID 和保存路径
                            task_id = str(uuid.uuid4())[:8]
                            ext = Path(original_filename).suffix or ".mp4"
                            video_path = UPLOAD_DIR / f"{task_id}{ext}"
                            output_path = OUTPUT_DIR / f"{task_id}.json"
                            
                            # 保存文件
                            with open(video_path, "wb") as f:
                                f.write(file_data)
                            
                            # 创建任务
                            tasks[task_id] = {
                                "id": task_id,
                                "filename": original_filename,
                                "status": "pending",
                                "progress": 0,
                                "message": "等待处理...",
                                "video_path": str(video_path),
                                "output_path": str(output_path),
                            }
                            
                            # 启动后台处理线程
                            thread = threading.Thread(
                                target=self.process_video,
                                args=(task_id,)
                            )
                            thread.daemon = True
                            thread.start()
                            
                            self.send_json_response({
                                "success": True,
                                "task_id": task_id,
                                "message": "视频已上传，开始处理..."
                            })
                            return
                
                self.send_json_response({"error": "无效的请求格式"}, 400)
                
            except Exception as e:
                self.send_json_response({"error": str(e)}, 500)
        else:
            self.send_json_response({"error": "未知接口"}, 404)

    def process_video(self, task_id: str):
        """在后台处理视频"""
        task = tasks[task_id]
        
        try:
            task["status"] = "processing"
            task["message"] = "正在提取音频..."
            task["progress"] = 10
            
            # 获取脚本路径
            script_path = Path(__file__).parent / "transcribe_video.py"
            
            # 运行转录脚本
            process = subprocess.Popen(
                [
                    sys.executable,
                    str(script_path),
                    task["video_path"],
                    "-o", task["output_path"],
                    "--model", "base"  # 使用 base 模型加快速度
                ],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
            
            # 读取输出并更新进度
            for line in process.stdout:
                line = line.strip()
                if line:
                    task["message"] = line
                    
                    # 解析进度
                    if "%" in line:
                        try:
                            import re
                            match = re.search(r"(\d+)%", line)
                            if match:
                                task["progress"] = min(95, int(match.group(1)))
                        except:
                            pass
                    elif "提取音频" in line:
                        task["progress"] = 15
                    elif "加载模型" in line or "Loading" in line:
                        task["progress"] = 20
                    elif "转录" in line or "Transcribing" in line:
                        task["progress"] = 30
                    elif "处理" in line:
                        task["progress"] = min(90, task["progress"] + 5)
            
            process.wait()
            
            if process.returncode == 0 and Path(task["output_path"]).exists():
                task["status"] = "completed"
                task["progress"] = 100
                task["message"] = "转录完成！"
            else:
                task["status"] = "failed"
                task["message"] = f"转录失败 (退出码: {process.returncode})"
                
        except Exception as e:
            task["status"] = "failed"
            task["message"] = f"处理出错: {str(e)}"

    def send_json_response(self, data: dict, status: int = 200):
        """发送 JSON 响应"""
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode("utf-8"))

    def get_upload_page(self) -> str:
        """返回上传页面 HTML"""
        return '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>视频转录服务</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .container {
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 600px;
            width: 100%;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
        }
        h1 {
            text-align: center;
            color: #1a1a2e;
            margin-bottom: 10px;
            font-size: 28px;
        }
        .subtitle {
            text-align: center;
            color: #666;
            margin-bottom: 30px;
        }
        .upload-zone {
            border: 3px dashed #ddd;
            border-radius: 15px;
            padding: 50px 20px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            background: #fafafa;
        }
        .upload-zone:hover, .upload-zone.dragover {
            border-color: #667eea;
            background: #f0f0ff;
        }
        .upload-zone .icon { font-size: 50px; margin-bottom: 15px; }
        .upload-zone p { color: #666; margin-bottom: 10px; }
        .upload-zone .hint { font-size: 13px; color: #999; }
        input[type="file"] { display: none; }
        .task-list { margin-top: 30px; }
        .task {
            background: #f8f9fa;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 15px;
        }
        .task-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
        }
        .task-name { font-weight: 600; color: #333; }
        .task-status {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 500;
        }
        .status-pending { background: #fff3cd; color: #856404; }
        .status-processing { background: #cce5ff; color: #004085; }
        .status-completed { background: #d4edda; color: #155724; }
        .status-failed { background: #f8d7da; color: #721c24; }
        .progress-bar {
            height: 8px;
            background: #e9ecef;
            border-radius: 4px;
            overflow: hidden;
            margin: 10px 0;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #667eea, #764ba2);
            transition: width 0.3s;
        }
        .task-message { font-size: 13px; color: #666; }
        .download-btn {
            display: inline-block;
            margin-top: 10px;
            padding: 8px 16px;
            background: #667eea;
            color: white;
            border-radius: 8px;
            text-decoration: none;
            font-size: 14px;
        }
        .download-btn:hover { background: #5a6fd6; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎬 视频转录服务</h1>
        <p class="subtitle">上传视频，自动识别语音并生成带时间戳的文字</p>
        
        <div class="upload-zone" id="uploadZone">
            <div class="icon">📁</div>
            <p>点击或拖拽视频到这里上传</p>
            <p class="hint">支持 MP4、MOV、AVI、MKV 等格式</p>
        </div>
        <input type="file" id="fileInput" accept="video/*">
        
        <div class="task-list" id="taskList"></div>
    </div>

    <script>
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');
        const taskList = document.getElementById('taskList');
        const tasks = new Map();

        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                uploadFile(e.dataTransfer.files[0]);
            }
        });
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                uploadFile(fileInput.files[0]);
            }
        });

        async function uploadFile(file) {
            const formData = new FormData();
            formData.append('file', file);

            try {
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });
                const data = await response.json();
                
                if (data.success) {
                    tasks.set(data.task_id, { id: data.task_id, filename: file.name });
                    pollTaskStatus(data.task_id);
                    renderTasks();
                } else {
                    alert('上传失败: ' + data.error);
                }
            } catch (error) {
                alert('上传出错: ' + error.message);
            }
        }

        async function pollTaskStatus(taskId) {
            try {
                const response = await fetch(`/api/status?id=${taskId}`);
                const data = await response.json();
                
                if (!data.error) {
                    tasks.set(taskId, data);
                    renderTasks();
                    
                    if (data.status === 'pending' || data.status === 'processing') {
                        setTimeout(() => pollTaskStatus(taskId), 2000);
                    }
                }
            } catch (error) {
                console.error('轮询出错:', error);
                setTimeout(() => pollTaskStatus(taskId), 5000);
            }
        }

        function renderTasks() {
            taskList.innerHTML = Array.from(tasks.values()).map(task => `
                <div class="task">
                    <div class="task-header">
                        <span class="task-name">${task.filename || task.id}</span>
                        <span class="task-status status-${task.status || 'pending'}">
                            ${getStatusText(task.status)}
                        </span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${task.progress || 0}%"></div>
                    </div>
                    <div class="task-message">${task.message || '准备中...'}</div>
                    ${task.status === 'completed' ? 
                        `<a href="/api/download/${task.id}" class="download-btn">📥 下载结果</a>` : 
                        ''}
                </div>
            `).join('');
        }

        function getStatusText(status) {
            const texts = {
                pending: '等待中',
                processing: '处理中',
                completed: '已完成',
                failed: '失败'
            };
            return texts[status] || '未知';
        }

        // 初始加载任务列表
        fetch('/api/tasks')
            .then(r => r.json())
            .then(data => {
                data.tasks.forEach(task => {
                    tasks.set(task.id, task);
                    if (task.status === 'pending' || task.status === 'processing') {
                        pollTaskStatus(task.id);
                    }
                });
                renderTasks();
            });
    </script>
</body>
</html>'''

    def log_message(self, format, *args):
        """自定义日志格式"""
        print(f"[{self.log_date_time_string()}] {args[0]}")


def main():
    """启动服务器"""
    print(f"""
╔══════════════════════════════════════════════════════════════╗
║                    🎬 视频转录服务                            ║
╠══════════════════════════════════════════════════════════════╣
║  服务地址: http://{HOST}:{PORT}                               ║
║  上传目录: {UPLOAD_DIR}
║  输出目录: {OUTPUT_DIR}
╠══════════════════════════════════════════════════════════════╣
║  使用方法:                                                    ║
║  1. 在浏览器中打开上面的地址                                  ║
║  2. 上传视频文件                                              ║
║  3. 等待转录完成后下载结果                                    ║
╠══════════════════════════════════════════════════════════════╣
║  按 Ctrl+C 停止服务                                           ║
╚══════════════════════════════════════════════════════════════╝
""")
    
    server = HTTPServer((HOST, PORT), TranscriptionHandler)
    
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n服务已停止")
        server.shutdown()


if __name__ == "__main__":
    main()

