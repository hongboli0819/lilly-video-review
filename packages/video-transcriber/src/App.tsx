import { useState } from "react";

interface TranscriptionResult {
  segments: Array<{
    start: number;
    end: number;
    text: string;
    words?: Array<{
      word: string;
      start: number;
      end: number;
    }>;
  }>;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${ms.toString().padStart(3, "0")}`;
}

export default function App() {
  const [transcription, setTranscription] = useState<TranscriptionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTime, setSelectedTime] = useState<number | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith(".json")) {
      // 加载已有的转录结果
      const text = await file.text();
      try {
        const data = JSON.parse(text);
        setTranscription(data);
      } catch {
        alert("无效的 JSON 文件");
      }
    } else {
      // 提示用户使用 Python 脚本处理视频
      alert(
        "视频转录需要使用 Python CLI 工具。\n\n" +
        "请在终端运行：\n" +
        "python scripts/transcribe_video.py <视频文件路径>\n\n" +
        "处理完成后，上传生成的 JSON 文件进行查看。"
      );
    }
  };

  const filteredSegments = transcription?.segments.filter((seg) =>
    searchQuery ? seg.text.includes(searchQuery) : true
  );

  const getSegmentAtTime = (time: number) => {
    return transcription?.segments.find(
      (seg) => time >= seg.start && time <= seg.end
    );
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      padding: "2rem",
      background: "linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)"
    }}>
      {/* Header */}
      <header style={{
        textAlign: "center",
        marginBottom: "3rem"
      }}>
        <h1 style={{
          fontSize: "2.5rem",
          fontWeight: 700,
          color: "#1e293b",
          marginBottom: "0.5rem",
          letterSpacing: "-0.02em"
        }}>
          🎬 视频转录工具
        </h1>
        <p style={{
          fontSize: "1.1rem",
          color: "#64748b",
          fontWeight: 400
        }}>
          精确到每一个字的时间戳
        </p>
      </header>

      {/* Upload Section */}
      <div style={{
        maxWidth: "800px",
        margin: "0 auto 2rem",
        padding: "2rem",
        background: "white",
        borderRadius: "1rem",
        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)"
      }}>
        <label style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem 2rem",
          border: "2px dashed #cbd5e1",
          borderRadius: "0.75rem",
          cursor: "pointer",
          transition: "all 0.2s ease",
          background: "#f8fafc"
        }}>
          <div style={{
            fontSize: "3rem",
            marginBottom: "1rem"
          }}>
            📄
          </div>
          <span style={{
            fontSize: "1.1rem",
            fontWeight: 500,
            color: "#475569",
            marginBottom: "0.5rem"
          }}>
            上传转录结果 JSON 文件
          </span>
          <span style={{
            fontSize: "0.875rem",
            color: "#94a3b8"
          }}>
            或拖拽文件到此处
          </span>
          <input
            type="file"
            accept=".json,.mp4,.mov,.avi,.mkv,.webm"
            onChange={handleFileUpload}
            style={{ display: "none" }}
          />
        </label>

        {loading && (
          <div style={{
            marginTop: "1.5rem",
            textAlign: "center",
            color: "#3b82f6"
          }}>
            <div style={{
              width: "2rem",
              height: "2rem",
              border: "3px solid #e2e8f0",
              borderTopColor: "#3b82f6",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 0.75rem"
            }} />
            加载中...
          </div>
        )}
      </div>

      {/* CLI Instructions */}
      <div style={{
        maxWidth: "800px",
        margin: "0 auto 2rem",
        padding: "1.5rem",
        background: "#1e293b",
        borderRadius: "0.75rem",
        color: "#e2e8f0"
      }}>
        <h3 style={{
          fontSize: "1rem",
          fontWeight: 600,
          marginBottom: "1rem",
          color: "#f8fafc"
        }}>
          💻 使用命令行处理视频
        </h3>
        <code style={{
          display: "block",
          padding: "1rem",
          background: "#0f172a",
          borderRadius: "0.5rem",
          fontSize: "0.875rem",
          fontFamily: "ui-monospace, monospace",
          overflowX: "auto"
        }}>
          <span style={{ color: "#94a3b8" }}># 安装依赖</span><br />
          pip install -r scripts/requirements.txt<br /><br />
          <span style={{ color: "#94a3b8" }}># 转录视频（支持 3-4 小时的长视频）</span><br />
          python scripts/transcribe_video.py 视频.mp4 -o 输出.json
        </code>
      </div>

      {/* Results Section */}
      {transcription && (
        <div style={{
          maxWidth: "1000px",
          margin: "0 auto"
        }}>
          {/* Search */}
          <div style={{
            marginBottom: "1.5rem",
            display: "flex",
            gap: "1rem"
          }}>
            <input
              type="text"
              placeholder="搜索文字..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                padding: "0.75rem 1rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                outline: "none"
              }}
            />
            <input
              type="number"
              placeholder="跳转到时间 (秒)"
              step="0.1"
              onChange={(e) => setSelectedTime(parseFloat(e.target.value) || null)}
              style={{
                width: "150px",
                padding: "0.75rem 1rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                outline: "none"
              }}
            />
          </div>

          {/* Time Jump Result */}
          {selectedTime !== null && (
            <div style={{
              marginBottom: "1.5rem",
              padding: "1rem",
              background: "#dbeafe",
              borderRadius: "0.5rem",
              color: "#1e40af"
            }}>
              <strong>时间 {formatTime(selectedTime)}:</strong>{" "}
              {getSegmentAtTime(selectedTime)?.text || "（无字幕）"}
            </div>
          )}

          {/* Transcription List */}
          <div style={{
            background: "white",
            borderRadius: "1rem",
            overflow: "hidden",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
          }}>
            <div style={{
              padding: "1rem 1.5rem",
              background: "#f1f5f9",
              borderBottom: "1px solid #e2e8f0",
              fontWeight: 600,
              color: "#475569"
            }}>
              转录结果 ({filteredSegments?.length || 0} 段)
            </div>
            <div style={{
              maxHeight: "500px",
              overflowY: "auto"
            }}>
              {filteredSegments?.map((segment, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "1rem 1.5rem",
                    borderBottom: "1px solid #f1f5f9",
                    display: "flex",
                    gap: "1.5rem",
                    alignItems: "flex-start"
                  }}
                >
                  <div style={{
                    fontSize: "0.8rem",
                    fontFamily: "ui-monospace, monospace",
                    color: "#3b82f6",
                    whiteSpace: "nowrap",
                    paddingTop: "0.125rem"
                  }}>
                    {formatTime(segment.start)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{
                      fontSize: "1rem",
                      lineHeight: 1.6,
                      color: "#1e293b"
                    }}>
                      {segment.text}
                    </p>
                    {segment.words && (
                      <div style={{
                        marginTop: "0.5rem",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "0.25rem"
                      }}>
                        {segment.words.map((word, widx) => (
                          <span
                            key={widx}
                            title={`${formatTime(word.start)} - ${formatTime(word.end)}`}
                            style={{
                              padding: "0.125rem 0.375rem",
                              background: "#f1f5f9",
                              borderRadius: "0.25rem",
                              fontSize: "0.75rem",
                              color: "#64748b",
                              cursor: "help"
                            }}
                          >
                            {word.word}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

