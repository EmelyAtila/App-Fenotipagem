# Fenotipagem de Plantas - TODO

## Backend & Database
- [x] Criar schema do banco de dados para armazenar histórico de análises
- [x] Integrar image_processor.py como módulo Python no backend
- [x] Integrar report_agent.py como módulo Python no backend
- [x] Criar endpoint tRPC para upload de imagens
- [x] Criar endpoint tRPC para processamento individual
- [ ] Criar endpoint tRPC para processamento em lote
- [x] Criar endpoint tRPC para listar histórico de análises
- [x] Criar endpoint tRPC para visualizar análise específica
- [x] Implementar armazenamento de imagens no S3

## Frontend
- [x] Criar página inicial com opções de processamento (individual/lote)
- [x] Implementar componente de upload de imagens (drag & drop)
- [x] Criar interface para seleção de modo de processamento
- [x] Implementar visualização de resultados (tabela de features)
- [x] Implementar visualização do relatório da IA (markdown)
- [x] Criar página de histórico de análises
- [x] Implementar visualização de imagens processadas
- [x] Adicionar indicadores de progresso durante processamento

## Docker & Deploy
- [x] Criar Dockerfile para o backend Node.js/Python
- [x] Criar docker-compose.yml com MySQL e aplicação
- [x] Configurar variáveis de ambiente para Docker
- [ ] Testar build e execução com Docker
- [x] Documentar instruções de uso do Docker

## Testes & Documentação
- [ ] Testar upload e processamento individual
- [ ] Testar processamento em lote
- [ ] Testar visualização de histórico
- [ ] Criar documentação de uso da aplicação
- [ ] Criar guia de instalação e execução

## Novas Funcionalidades
- [x] Adicionar seleção de características no backend (parâmetros opcionais)
- [x] Criar interface de checkboxes para seleção de características no frontend
- [x] Modificar Python wrapper para aceitar parâmetros de features selecionadas
- [ ] Criar arquivo ZIP da aplicação completa
