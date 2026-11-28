// Erros que viram resposta HTTP. O middleware tratarErros usa o campo "status".
export class ErroHttp extends Error {
  constructor(mensagem, status) { super(mensagem); this.status = status; }
}
export class ErroDeValidacao extends ErroHttp { constructor(m) { super(m, 400); } }
export class NaoAutorizado extends ErroHttp { constructor(m = 'Faça login para continuar.') { super(m, 401); } }
export class NaoEncontrado extends ErroHttp { constructor(m = 'Não encontrado.') { super(m, 404); } }
export class Conflito extends ErroHttp { constructor(m) { super(m, 409); } }
