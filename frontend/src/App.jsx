import { useState } from 'react'
import Home from './Home'
import Auth from './Auth'

function App() {
  const [page, setPage] = useState('home')

  if (page === 'login') {
    return <Auth initialMode="login" onBack={() => setPage('home')} />
  }

  if (page === 'signup') {
    return <Auth initialMode="signup" onBack={() => setPage('home')} />
  }

  return (
    <Home
      onSignIn={() => setPage('login')}
      onSignUp={() => setPage('signup')}
    />
  )
}

export default App
