# TRF-01 — CRIAÇÃO DE CAMPANHA DE TESTE (META ADS – BR / GLOBAL)

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|---|---|
| Código | TRF-01 |
| Área | Tráfego |
| Responsável | Operador(a) de Tráfego — Meta Ads |
| Backup | Gestor de Performance |
| Versão | 1.0 |

---

## 2. OBJETIVO

Garantir que toda campanha de teste seja criada com:

- Nome no padrão oficial
- Objetivo correto (Vendas)
- Pixel + evento funcionando
- Público correto (Broad ou Interesses definidos)
- Posicionamentos confirmados
- Criativos corretos e aprovados
- URL certa
- Estrutura replicável para relatórios e escala
- Agendamento correto

Tudo sem improviso e sem interpretação pessoal.

---

## 3. QUANDO USAR

Use este processo quando:

- Testar um produto novo
- Testar um novo país ou Tier
- Testar um novo ângulo criativo
- Reiniciar a estrutura do zero
- Criar a primeira campanha de um produto
- Criar uma nova rota de criativos já agendados

---

## 4. INPUTS (O QUE PRECISA ANTES DE COMEÇAR)

Só avance se **100%** estiver OK:

```
[ ] Business Manager correto identificado
[ ] Conta de anúncios correta selecionada
[ ] Pixel instalado + evento Purchase ativo
[ ] Página de vendas funcionando (testar antes)
[ ] Criativos aprovados disponíveis no Drive
[ ] Copy oficial aprovada
[ ] Agenda de criativos do dia anterior revisada
[ ] Nome no padrão oficial da marca definido
[ ] Orçamento padrão definido
```

---

## 5. OUTPUTS (O QUE PRECISA ESTAR PRONTO AO FINAL)

Ao finalizar você terá:

- 1 campanha nova ativa ou agendada
- Conjuntos configurados no padrão
- Anúncios com criativos corretos
- Público correto configurado
- Orçamento correto
- URL revisada e testada
- Agendada para 00h01 (quando aplicável)
- Registro feito no sistema interno

---

## 6. FERRAMENTAS USADAS

- Chrome
- business.facebook.com (Gerenciador de Anúncios)
- Gerenciador de Eventos
- Google Drive (criativos / copy)
- Notion / OS interno

---

## 7. PASSO A PASSO

---

### PARTE 0 — PRÉ-CHECAGEM (fazer ANTES de abrir o Meta)

1. Abrir a agenda de criativos do dia anterior
2. Identificar os criativos que precisam ir para os anúncios hoje
3. Confirmar se o vídeo/imagem está disponível no Drive
4. Confirmar se a copy oficial já foi aprovada
5. Confirmar o Tier do país (Global) ou BR
6. Confirmar o orçamento padrão daquele produto/mercado

> ⚠️ Se algum item estiver faltando → NÃO criar campanha. Avisar no grupo de Performance usando o protocolo das 4 linhas.

---

### PARTE 1 — ACESSAR O GERENCIADOR DE ANÚNCIOS

1. Abrir Chrome
2. Digitar: `business.facebook.com`
3. Selecionar o Business correto (ex: Apex Hair)
4. No menu lateral, clicar em **Gerenciador de Anúncios**
5. Verificar que está na conta correta (olhar topo da tela)

---

### PARTE 2 — CRIAR A CAMPANHA

1. Clicar em **Campanhas**
2. Clicar em **Criar** (botão verde)
3. Escolher **Vendas**
4. Clicar em **Continuar**

---

### PARTE 3 — CONFIGURAÇÃO DA CAMPANHA

#### 3.1 Nome da Campanha

Use exatamente o padrão:

**GLOBAL:**
```
Apex – Global – Teste – [País/Tier] – [Dia/Mês] – CBO – DARKIZZAT (opcional)
```

**BRASIL:**
```
Apex – BR – Teste – [Dia/Mês] – CBO
```

#### 3.2 Configurações

1. Tipo de compra: **Leilão**
2. Objetivo: **Vendas**
3. Ativar CBO (se for padrão)
4. Inserir orçamento:
   - Global → US$ 50/dia
   - BR → R$ 100/dia
   *(ajustar conforme regra interna)*
5. Clicar em **Próximo**

---

### PARTE 4 — CONFIGURAÇÃO DO CONJUNTO DE ANÚNCIOS

1. Nomear o conjunto:
   ```
   País/Região – Idade – Gênero – Broad/Interesse
   Ex.: Europa Tier A – 25-54 – Todos – Broad
   ```
2. Evento de conversão → **Purchase**
3. Pixel → confirmar que é o correto
4. Localização:
   - Global → países corretos do Tier
   - BR → Brasil
5. Idade: **25–54**
6. Gênero: **Todos**
7. Idioma: **Inglês** (GLOBAL)
8. Interesses:
   - BROAD → deixar vazio
   - Com interesses → adicionar 1–3 blocos
9. Posicionamentos: **Automáticos**
10. Clicar em **Próximo**

---

### PARTE 5 — CONFIGURAÇÃO DO ANÚNCIO

1. Nome do anúncio:
   ```
   Vídeo 01 – UGC – 30s
   ou
   Imagem 01 – Antes/Depois
   ```
2. Identidade:
   - Página do Facebook correta
   - Conta do Instagram correta
3. Adicionar mídia → selecionar vídeo/imagem aprovada
4. Copiar + colar o texto principal
5. Colocar título
6. Colocar descrição (se houver)
7. Inserir URL da página → **testar clicando**
8. CTA → **Comprar Agora**

---

### PARTE 6 — AGENDAMENTO E PUBLICAÇÃO

1. Subir para o topo e revisar tudo
2. Publicar OU agendar:
   - Se programando para o dia seguinte → **Agendar para 00h01**
3. Esperar o Meta confirmar verde
4. Registrar no sistema interno:
   - Nome da campanha
   - Link da campanha
   - País/Tier
   - Orçamento
   - Data

---

## 8. CHECKLIST FINAL (confirmar antes de dizer "terminei")

```
[ ] Objetivo = Vendas (não Tráfego, não Alcance)
[ ] Nome no padrão correto
[ ] País correto configurado
[ ] Pixel correto selecionado
[ ] Evento Purchase configurado
[ ] BROAD ou Interesses corretos
[ ] Criativo certo selecionado
[ ] Copy certa inserida
[ ] URL correta e testada (2 cliques de teste)
[ ] Agendado para 00h01 (se aplicável)
[ ] Campanha publicada / confirmada verde
[ ] Registrado no sistema interno
```

---

## 9. ERROS QUE NÃO PODEM ACONTECER

| Erro | Impacto |
|---|---|
| Objetivo errado (alcance/tráfego) | Campanha gasta sem compras |
| Pixel errado | Dados vão para a conta errada |
| URL quebrada | Cliente chega em página 404 |
| País errado | Gasta para público incorreto |
| Criativo errado | Mensagem desconexa |
| Naming errado | Impossível rastrear nos relatórios |
| Publicar sem revisar | Qualquer combinação dos erros acima |

---

## 10. PONTOS DE AUTOMAÇÃO FUTURA

- Naming automático via template
- Verificação automática de evento Purchase ativo
- Registro automático no Notion ao publicar
- Verificação de URL válida antes de publicar

---

## 11. EXEMPLO: RUIM vs BOM

### RUIM

```
Nome: nova camp — Brasil 18-65
Objetivo: Tráfego
Sem copy
Sem registro
```

### BOM

```
Nome: Apex – Global – Teste – Tier A – 01/12 – CBO
Objetivo: Vendas
Público: Broad – Europa Tier A – 25-54
Pixel: Apex Global — Purchase confirmado
Criativo: UGC – Ana – 30s (Drive /Criativos/Dez/Aprovados)
URL testada: 2 cliques ✅
Agendado: 00h01 ✅
Registrado: Notion – TRF-01 – 01/12 ✅
```
