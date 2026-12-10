import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAuthStatus, login } from '../api/auth.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // 画面を開いたときにログイン状態を確認し、ログイン済みなら会員情報の画面へ移動する。
  // この GET の応答で、CSRF トークンの Cookie（XSRF-TOKEN）も受け取れる。
  useEffect(() => {
    getAuthStatus()
      .then((status) => {
        if (status.loggedIn) {
          navigate('/member')
        }
      })
      .catch(() => setErrorMessage('サーバーに接続できません。backend が起動しているか確認してください。'))
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    try {
      await login(loginId, password)
      navigate('/member')
    } catch (error) {
      if (error.status === 401) {
        setErrorMessage('ログイン ID またはパスワードが違います。')
      } else {
        setErrorMessage(`ログインできませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <main className="container">
      <h1>ログイン</h1>
      <form onSubmit={handleSubmit}>
        <label>
          ログイン ID
          <input value={loginId} onChange={(e) => setLoginId(e.target.value)} required />
        </label>
        <label>
          パスワード
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {errorMessage && <p className="error">{errorMessage}</p>}
        <button type="submit">ログイン</button>
      </form>
    </main>
  )
}
