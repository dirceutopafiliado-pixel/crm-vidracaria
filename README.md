# Vidraçaria Minas — CRM para vidraçarias

CRM para organizar contatos, ordens de serviço, medidas e orçamentos. O quadro Kanban permite arrastar ordens entre etapas no computador. No celular, abra a ordem e use o campo **Etapa** para movê-la. A visualização em lista também está disponível.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra o endereço indicado pelo Vite. Para gerar a versão de produção, use `npm run build`.

## Como usar

1. Em **Contatos**, cadastre clientes, parceiros e fornecedores.
2. Em **Ordens de serviço**, use **Nova ordem** para cadastrar o serviço, vincular contatos e, se necessário, adicionar medidas e arquivos.
3. Nas ordens associadas a um cliente com WhatsApp válido, o botão **WhatsApp** abre a conversa com uma mensagem pronta. O envio é manual.

O CRM não precisa de login, banco de dados ou variáveis de ambiente. Os registros e anexos são salvos no armazenamento do navegador, isolados por endereço e perfil. Não há sincronização nem backup na nuvem; limpar os dados do site pode apagar os registros. Na primeira visita, o CRM mostra exemplos fictícios editáveis.

Cada ordem aceita até três anexos JPG, PNG, WebP ou PDF, de até 400 KB por arquivo, sujeitos ao espaço disponível no armazenamento do navegador.
