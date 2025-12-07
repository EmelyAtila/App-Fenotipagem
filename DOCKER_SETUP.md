# Fenotipagem de Plantas - Docker Setup

Este guia explica como executar a aplicação de fenotipagem de plantas usando Docker.

## Pré-requisitos

*   **Docker:** Versão 20.10 ou superior
*   **Docker Compose:** Versão 1.29 ou superior
*   **Chave API da OpenAI:** Necessária para gerar relatórios com IA

## Configuração Rápida

### 1. Clonar o Repositório

```bash
git clone <seu-repositorio>
cd fenotipagem-app
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Database Configuration
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_DATABASE=fenotipagem
MYSQL_USER=fenotipagem
MYSQL_PASSWORD=fenotipagem123

# JWT Secret (gere uma string aleatória segura)
JWT_SECRET=sua-chave-secreta-aqui

# OpenAI API Key (OBRIGATÓRIO)
OPENAI_API_KEY=sk-sua-chave-openai-aqui
```

**Importante:** Substitua `sua-chave-openai-aqui` pela sua chave real da OpenAI. Obtenha em: https://platform.openai.com/api-keys

### 3. Construir e Iniciar os Containers

```bash
docker-compose up -d --build
```

Este comando irá:
*   Construir a imagem Docker da aplicação
*   Baixar a imagem do MySQL
*   Criar e iniciar os containers
*   Configurar a rede entre os serviços

### 4. Aguardar a Inicialização

O MySQL pode levar alguns segundos para inicializar. Verifique os logs:

```bash
docker-compose logs -f
```

Aguarde até ver a mensagem: `Server running on http://localhost:3000/`

### 5. Acessar a Aplicação

Abra seu navegador e acesse:

```
http://localhost:3000
```

## Comandos Úteis

### Parar os Containers

```bash
docker-compose down
```

### Parar e Remover Volumes (Limpar Banco de Dados)

```bash
docker-compose down -v
```

### Ver Logs

```bash
# Todos os serviços
docker-compose logs -f

# Apenas a aplicação
docker-compose logs -f app

# Apenas o MySQL
docker-compose logs -f mysql
```

### Reiniciar os Serviços

```bash
docker-compose restart
```

### Executar Migrações do Banco de Dados

```bash
docker-compose exec app pnpm db:push
```

## Estrutura dos Containers

| Container | Porta | Descrição |
| :--- | :--- | :--- |
| **fenotipagem-app** | 3000 | Aplicação Node.js + Python |
| **fenotipagem-mysql** | 3306 | Banco de dados MySQL 8.0 |

## Volumes

| Volume | Descrição |
| :--- | :--- |
| **mysql_data** | Dados persistentes do MySQL |
| **temp_images** | Imagens temporárias durante o processamento |

## Solução de Problemas

### Erro: "Cannot connect to MySQL"

*   Aguarde alguns segundos para o MySQL inicializar completamente
*   Verifique os logs do MySQL: `docker-compose logs mysql`
*   Certifique-se de que a porta 3306 não está em uso

### Erro: "OpenAI API key not found"

*   Verifique se a variável `OPENAI_API_KEY` está definida no arquivo `.env`
*   Certifique-se de que a chave é válida

### Erro: "Port 3000 already in use"

*   Pare o serviço que está usando a porta 3000
*   Ou altere a porta no `docker-compose.yml`:
    ```yaml
    ports:
      - "8080:3000"  # Usa a porta 8080 no host
    ```

## Desenvolvimento Local

Se você quiser desenvolver localmente sem Docker:

1.  Instale Node.js 22 e Python 3.11
2.  Instale as dependências:
    ```bash
    pnpm install
    pip install -r python/requirements.txt
    ```
3.  Configure o banco de dados MySQL localmente
4.  Configure as variáveis de ambiente
5.  Execute o servidor de desenvolvimento:
    ```bash
    pnpm dev
    ```

## Backup do Banco de Dados

### Criar Backup

```bash
docker-compose exec mysql mysqldump -u fenotipagem -pfenotipagem123 fenotipagem > backup.sql
```

### Restaurar Backup

```bash
docker-compose exec -T mysql mysql -u fenotipagem -pfenotipagem123 fenotipagem < backup.sql
```

## Produção

Para uso em produção, considere:

1.  **Usar senhas fortes** para o MySQL e JWT_SECRET
2.  **Configurar HTTPS** com um proxy reverso (Nginx, Traefik)
3.  **Configurar backups automáticos** do banco de dados
4.  **Monitorar logs** e recursos dos containers
5.  **Usar volumes nomeados** para persistência de dados

## Suporte

Para problemas ou dúvidas, abra uma issue no repositório.
