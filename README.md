Minha Loja

Sobre o projeto

Aplicativo de loja virtual desenvolvido com React Native, Expo e TypeScript, integrado à API disponibilizada pelo professor.

Funcionalidades

- Cadastro, login e logout.
- Persistência da sessão.
- Catálogo de produtos.
- Busca e filtro por categoria.
- Detalhes dos produtos.
- Carrinho de compras.
- Alteração de quantidades e remoção de produtos.
- Seleção da forma de pagamento.
- Finalização e confirmação da compra.

Tecnologias

- React Native
- Expo
- TypeScript
- React Navigation
- Context API
- Expo SecureStore

Organização do projeto

- `App.tsx`: autenticação e navegação.
- `src/api.ts`: comunicação com a API.
- `src/Loja.tsx`: catálogo de produtos.
- `src/Detalhes.tsx`: detalhes dos produtos.
- `src/Carrinho.tsx`: carrinho, pagamento e confirmação.
- `src/CarrinhoRepository.tsx`: estado compartilhado do carrinho.

O Context API foi utilizado para compartilhar os dados do carrinho entre as telas, permitindo atualizar automaticamente a quantidade de produtos e os valores.

Como executar

1. Instale as dependências com `npm install`.
2. Crie um arquivo `.env` na raiz do projeto.
3. Adicione a variável abaixo ao arquivo:

`EXPO_PUBLIC_API_URL=https://loja-api-wheat.vercel.app`

4. Execute `npx expo start`.
5. Escaneie o QR Code utilizando o Expo Go no celular.



