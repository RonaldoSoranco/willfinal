const API = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || "https://loja-api-wheat.vercel.app"
).replace(/\/+$/, "");

export type Usuario = {

id: number;
nome:string;
email: string;

};

export type RespostaLogin = {

token: string;
usuario: Usuario;

};

export async function cadastrarUsuario(
  nome: string,
  email: string,
  senha: string
): Promise<Usuario> {
  const resposta = await fetch(`${API}/usuarios`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nome, email, senha }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || "Erro ao cadastrar");
  }

  return dados;
}

export async function fazerLogin(
  email: string,
  senha: string
): Promise<RespostaLogin> {
  const resposta = await fetch(`${API}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, senha }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.erro || "Erro ao fazer login");
  }

  return dados;
}

export type Produto = {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
  estoque: number;
  imagem: string;
};

export async function buscarProdutos(
  token: string,
  busca = "",
  categoria = ""
): Promise<Produto[]> {
  const resposta = await fetch(
    `${API}/produtos?busca=${encodeURIComponent(busca)}&categoria=${encodeURIComponent(categoria)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}

export type Categoria = {
  id: string;
  nome: string;
};

export async function buscarCategorias(
  token: string
): Promise<Categoria[]> {
  const resposta = await fetch(`${API}/categorias`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}

export async function buscarProduto(
  token: string,
  id: number
): Promise<Produto> {
  const resposta = await fetch(`${API}/produtos/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}

export type ItemCarrinho = {
  produtoId: number;
  nome: string;
  preco: number;
  imagem: string;
  quantidade: number;
  subtotal: number;
};

export type Carrinho = {
  usuarioId: number;
  itens: ItemCarrinho[];
  quantidadeTotal: number;
  total: number;
};

export async function buscarCarrinho(token: string): Promise<Carrinho> {
  const resposta = await fetch(`${API}/carrinho`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}

export async function adicionarAoCarrinho(
  token: string,
  produtoId: number,
  quantidade: number
): Promise<Carrinho> {
  const resposta = await fetch(`${API}/carrinho/itens`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      produtoId,
      quantidade,
    }),
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}

export async function alterarQuantidade(
  token: string,
  produtoId: number,
  quantidade: number
): Promise<Carrinho> {
  const resposta = await fetch(`${API}/carrinho/itens/${produtoId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      quantidade,
    }),
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}


export async function removerDoCarrinho(
  token: string,
  produtoId: number
): Promise<Carrinho> {
  const resposta = await fetch(`${API}/carrinho/itens/${produtoId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}


export type FormaPagamento = "pix" | "cartao" | "boleto";

export type Compra = {
  id: number;
  usuarioId: number;
  itens: ItemCarrinho[];
  quantidadeTotal: number;
  total: number;
  formaPagamento: FormaPagamento;
  status: "confirmada";
  criadaEm: string;
};

export type OpcaoPagamento = {
  id: FormaPagamento;
  nome: string;
};

export async function buscarFormasPagamento(
  token: string
): Promise<OpcaoPagamento[]> {
  const resposta = await fetch(`${API}/formas-pagamento`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados.map((item: OpcaoPagamento | FormaPagamento) =>
    typeof item === "string"
      ? { id: item, nome: item }
      : item
  );
}

export async function finalizarCompra(
  token: string,
  formaPagamento: FormaPagamento
): Promise<Compra> {
  const resposta = await fetch(`${API}/compras`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ formaPagamento }),
  });

  const dados = await resposta.json();

  if (resposta.status === 401) {
    throw new Error("SESSAO_EXPIRADA");
  }

  if (!resposta.ok) {
    throw new Error(dados.erro);
  }

  return dados;
}
