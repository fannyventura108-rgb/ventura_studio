# VENTURA STUDIO

Aplicativo web instalável (PWA) para gestão pessoal de nail designer.

## Publicar no GitHub Pages
1. Crie um repositório novo chamado `ventura-studio`.
2. Envie todos os arquivos desta pasta para a raiz do repositório.
3. Em Settings → Pages, escolha Deploy from a branch, `main` e `/ (root)`.
4. Abra o endereço Pages no Safari do iPhone.
5. Toque em Compartilhar → Adicionar à Tela de Início.

## Recursos iniciais
- Tela de abertura e painel inicial.
- Cadastro de agendamentos e clientes.
- Lançamento de despesas.
- Resumo mensal de entradas, saídas e saldo.
- Dados locais no navegador (localStorage).
- Exportação de agendamentos em arquivo `.ics` para importar no Calendário.

## Limitações importantes
Os dados ficam neste navegador/dispositivo. Faça backup regularmente; limpar os dados do Safari pode apagá-los. A exportação `.ics` não é sincronização bidirecional automática. Para isso será necessária integração nativa ou serviço de calendário autenticado.
