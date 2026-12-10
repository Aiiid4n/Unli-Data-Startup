import { useEffect, useRef, useState } from 'react'
import './Home.css'

const SAMPLE_RESULT = {
  name: 'Scanned item',
  description:
    'Demo description for this item. Replace later with real recognition results.',
  alternatives: ['Similar item A', 'Similar item B', 'Similar item C'],
}

function Home({ onSignIn, onSignUp }) {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [scannedImage, setScannedImage] = useState(null)
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState([])
  const [scanOpen, setScanOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)
  const streamRef = useRef(null)

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  const closeScan = () => {
    stopCamera()
    setScanOpen(false)
    setCameraError('')
  }

  useEffect(() => {
    if (!scanOpen) return undefined

    let cancelled = false

    const startCamera = async () => {
      setCameraError('')
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
      } catch {
        setCameraError('Camera not available. Upload a photo instead.')
      }
    }

    startCamera()

    return () => {
      cancelled = true
      stopCamera()
    }
  }, [scanOpen])

  const runSearch = (term, imageUrl = null) => {
    const trimmed = term.trim()
    if (!trimmed && !imageUrl) return

    const label = trimmed || 'Scanned item'
    setQuery(label)
    setScannedImage(imageUrl)
    setResult({
      ...SAMPLE_RESULT,
      name: label,
      description: imageUrl
        ? `From your photo of “${label}”. ${SAMPLE_RESULT.description}`
        : `Results for “${label}”: ${SAMPLE_RESULT.description}`,
    })
    setChat([
      {
        role: 'ai',
        text: `Ask a follow-up about “${label}”.`,
      },
    ])
  }

  const analyzeImage = (imageUrl, label = 'Scanned item') => {
    setAnalyzing(true)
    closeScan()
    window.setTimeout(() => {
      runSearch(label, imageUrl)
      setAnalyzing(false)
    }, 500)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setScannedImage(null)
    runSearch(query)
  }

  const handleCapture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !video.videoWidth) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    analyzeImage(canvas.toDataURL('image/jpeg', 0.92))
  }

  const handleFilePick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      analyzeImage(
        String(reader.result),
        file.name.replace(/\.[^.]+$/, '') || 'Uploaded item'
      )
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleAsk = (e) => {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed) return

    setChat((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      {
        role: 'ai',
        text: result
          ? `About “${result.name}”: ${trimmed} (demo reply)`
          : 'Search or scan an item first.',
      },
    ])
    setQuestion('')
  }

  return (
    <div className="home">
      <header className="home-header">
        <strong className="brand">Unli Data</strong>
        <div className="auth-actions">
          <button type="button" onClick={onSignIn}>
            Sign in
          </button>
          <button type="button" className="primary" onClick={onSignUp}>
            Sign up
          </button>
        </div>
      </header>

      <main className="home-main">
        <h1>Search or scan item</h1>

        <form className="row" onSubmit={handleSearch}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search item…"
          />
          <button type="submit" className="primary">
            Search
          </button>
          <button type="button" onClick={() => setScanOpen(true)} disabled={analyzing}>
            {analyzing ? 'Analyzing…' : 'Scan'}
          </button>
        </form>

        <section>
          <h2>Item details</h2>
          {!result ? (
            <p className="muted">Search or scan an item to see results.</p>
          ) : (
            <div>
              {scannedImage && (
                <img className="preview" src={scannedImage} alt={`Scanned: ${result.name}`} />
              )}
              <h3>{result.name}</h3>
              <p>{result.description}</p>
              <h4>Alternatives</h4>
              <ul>
                {result.alternatives.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setScannedImage(null)
                        runSearch(item)
                      }}
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section>
          <h2>Follow-up questions (AI)</h2>
          <div className="chat">
            {chat.length === 0 ? (
              <p className="muted">Ask a question after you search or scan.</p>
            ) : (
              chat.map((msg, i) => (
                <p key={`${msg.role}-${i}`}>
                  <strong>{msg.role === 'ai' ? 'AI' : 'You'}:</strong> {msg.text}
                </p>
              ))
            )}
          </div>
          <form className="row" onSubmit={handleAsk}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a follow-up…"
            />
            <button type="submit" className="primary">
              Ask
            </button>
          </form>
        </section>
      </main>

      {scanOpen && (
        <div className="overlay">
          <div className="sheet">
            <div className="sheet-top">
              <h2>Scan</h2>
              <button type="button" onClick={closeScan}>
                Close
              </button>
            </div>

            <div className="camera">
              {!cameraError ? (
                <video ref={videoRef} playsInline muted autoPlay />
              ) : (
                <p className="muted">{cameraError}</p>
              )}
            </div>

            <canvas ref={canvasRef} hidden />

            <div className="row">
              {!cameraError && (
                <button type="button" className="primary" onClick={handleCapture}>
                  Capture
                </button>
              )}
              <button type="button" onClick={() => fileInputRef.current?.click()}>
                Upload photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={handleFilePick}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Home
