export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const SEM_API = 'Não consegui falar com a API. Ela está rodando na porta 3000?';

/** Chamada à API NestJS (o Vite encaminha /api para http://localhost:3000). */
export async function request(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: 'Bearer ' + token }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(SEM_API, 0);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* resposta sem corpo JSON */
  }
  if (!res.ok) {
    const mensagem = [data?.message].flat().filter(Boolean).join(' • ');
    throw new ApiError(
      mensagem || (res.status >= 500 ? SEM_API : 'Falha na requisição.'),
      res.status,
    );
  }
  return data;
}
