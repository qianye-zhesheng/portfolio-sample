// サーバー（Spring Boot）と通信するための共通処理。
// 画面のコンポーネントからは直接 fetch を呼ばず、auth.js や member.js を通して使う。

const CSRF_COOKIE_NAME = 'XSRF-TOKEN'
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN'

// その時点の Cookie から CSRF トークンを読み出す。
// トークンはログイン・ログアウトのたびに入れ替わるので、起動時に1回だけ読んで保存せず、送信のたびに読み直す。
function getCsrfToken() {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(CSRF_COOKIE_NAME + '='))
  if (!cookie) {
    return null
  }
  return decodeURIComponent(cookie.substring(CSRF_COOKIE_NAME.length + 1))
}

// レスポンスを確認し、成功なら JSON を返す。失敗ならステータスコード（401 など）付きのエラーを投げる
async function handleResponse(response) {
  if (!response.ok) {
    const error = new Error(`サーバーからエラーが返りました（${response.status}）`)
    error.status = response.status
    throw error
  }
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

// GET リクエスト（データの取得）。GET には CSRF トークンは要らない
export async function apiGet(path) {
  const response = await fetch(path)
  return handleResponse(response)
}

// POST リクエスト（ログイン・更新など）。CSRF トークンをヘッダーに付けて送る。
// body が URLSearchParams ならフォーム形式、オブジェクトなら JSON 形式で送る。
export async function apiPost(path, body) {
  // トークンの Cookie がまだない場合（ログアウト直後など）は、先に GET を1回送って受け取る
  if (!getCsrfToken()) {
    await fetch('/api/auth/status')
  }

  const headers = { [CSRF_HEADER_NAME]: getCsrfToken() }
  let requestBody = body
  if (body !== undefined && !(body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json'
    requestBody = JSON.stringify(body)
  }

  const response = await fetch(path, { method: 'POST', headers, body: requestBody })
  return handleResponse(response)
}
