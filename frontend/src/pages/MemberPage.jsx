import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getMember, updateMember } from '../api/member.js'
import Header from '../components/Header.jsx'

export default function MemberPage() {
  const navigate = useNavigate()
  const [loginId, setLoginId] = useState('')
  const [form, setForm] = useState({ name: '', email: '', birthdate: '' })
  const [message, setMessage] = useState('')

  // 画面を開いたときに会員情報を取得する。
  // 未ログイン（401）ならログイン画面へ移動する
  useEffect(() => {
    getMember()
      .then((member) => {
        setLoginId(member.loginId)
        setForm({ name: member.name ?? '', email: member.email ?? '', birthdate: member.birthdate ?? '' })
      })
      .catch((error) => {
        if (error.status === 401) {
          navigate('/login')
        } else {
          setMessage('会員情報を取得できませんでした。')
        }
      })
  }, [navigate])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    try {
      const updated = await updateMember(form)
      setForm({ name: updated.name, email: updated.email, birthdate: updated.birthdate })
      setMessage('保存しました。')
    } catch (error) {
      if (error.status === 401) {
        navigate('/login')
      } else if (error.status === 400) {
        setMessage('入力内容を確認してください。')
      } else {
        setMessage(`保存できませんでした（${error.status ?? '通信エラー'}）。`)
      }
    }
  }

  return (
    <>
      <Header loginId={loginId} />
      <main className="container">
        <h1>会員情報</h1>
        <p>ログイン ID：{loginId}</p>
        <form onSubmit={handleSubmit}>
          <label>
            氏名
            <input name="name" value={form.name} onChange={handleChange} maxLength={50} required />
          </label>
          <label>
            メールアドレス
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            生年月日
            <input type="date" name="birthdate" value={form.birthdate} onChange={handleChange} required />
          </label>
          {message && <p className="message">{message}</p>}
          <button type="submit">保存する</button>
        </form>
      </main>
    </>
  )
}
