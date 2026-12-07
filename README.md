# Dakí

MVP acadêmico de compra e venda em Itapajé, criado a partir do [protótipo no Figma](https://www.figma.com/design/gGjDg1I0TZwKk6hll69YUw/Projetos-02?node-id=20-839).

## Demonstração

Com Node.js disponível, execute `npm start` na pasta do projeto e abra [o servidor local](http://127.0.0.1:4173/). O projeto não exige instalação de dependências. Se o PowerShell bloquear `npm.ps1`, execute `node server.js`.

- Na tela de boas-vindas, escolha **Explorar como visitante** ou cadastre um perfil com dados fictícios.
- Em **Buscar**, procure por **geladeira**, abra um produto, adicione-o ao carrinho e confirme a compra simulada.
- Em **Anunciar**, preencha o formulário e veja o anúncio na busca ou em **Perfil → Meus anúncios**.

Anúncios, fotos, carrinho, favoritos e perfil ficam no navegador. A instalação depende do suporte do navegador e de uma origem segura (HTTPS ou localhost). Depois do carregamento inicial, o aplicativo pode abrir offline.

As fotos ilustrativas do catálogo estão em `dist/images`. A tela de cada anúncio de exemplo indica a autoria, a fonte e a licença da foto.

## GitHub Pages

1. Envie o projeto para um repositório público no GitHub.
2. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**.
3. Na aba **Actions**, abra **Publicar Dakí no GitHub Pages** e clique em **Run workflow** na branch padrão.
4. Copie a URL em **Settings → Pages** após o deploy concluir. Em um repositório de projeto, ela segue o formato `https://usuario.github.io/repositorio/`.

O workflow também roda nos envios à branch padrão e publica os arquivos de `dist`. Cada dispositivo terá seu próprio catálogo de demonstração e armazenamento local. Um anúncio publicado em um dispositivo fica nesse dispositivo.
