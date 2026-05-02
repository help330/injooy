# COMO DOCUMENTAR PROCESSOS — GUIA OFICIAL

## REGRA DE OURO

> "Se um novato, lendo o documento, consegue repetir 80–90% do que hoje só o sênior sabe fazer → o processo está bem documentado. Se ele precisa ficar te chamando no WhatsApp → não está."

---

## PASSO 1 — COMECE PELO MAPA GERAL

Antes de documentar, você precisa de um mapa:

1. Liste as grandes áreas (Tráfego, Criativo, Loja/Tech, Logística, Suporte, Financeiro, Conteúdo/Marca)
2. Para cada área, responda: "Quais são os 3–10 processos principais?"

Cada linha desse mapa depois vira 1 documento SOP.

---

## PASSO 2 — ESTRUTURA PADRÃO DE UM SOP

Use sempre este modelo. Documentar vira "encher formulário":

```
1. Título do Processo (com código: área-número)
2. Objetivo (1 parágrafo: para que isso existe?)
3. Quando usar (em que situação esse processo é acionado?)
4. Responsável principal (cargo/função, não o nome da pessoa)
5. Inputs (o que a pessoa precisa ter na mão para começar)
6. Outputs (o que precisa estar pronto no final)
7. Ferramentas usadas (ex: Meta Ads, Shopify, Planilha X, Notion)
8. Passo a passo numerado ← coração do processo
9. Critérios de qualidade / Checklist de validação
10. Erros comuns / atenção
11. Pontos de automação possíveis
```

---

## PASSO 3 — COMO EXTRAIR O PROCESSO DA CABEÇA DO TIME

Você não precisa sentar e escrever tudo sozinho:

1. **Escolha o processo crítico** — ex: "Criar criativo novo para campanha global do Apex"
2. **Peça ao dono gravar a tela executando normalmente** (Loom, Screen Studio, OBS)
   - Importante: ele vai narrando o que está fazendo e por quê
3. **Transcreva com IA** — joga no Claude/ChatGPT e pede:
   > "Transforme essa transcrição em um SOP seguindo esse modelo: [cola o modelo padrão]"
4. **Revisa 1x e sobe no repositório oficial**

Isso garante que o processo é real — não imaginário.

---

## PASSO 4 — COMO ESCREVER O PASSO A PASSO

Use sempre este estilo:
- Frases curtas
- Verbo de ação no começo
- 1 passo = 1 ação principal
- Sem opinião, só instrução

### Exemplo RUIM:
> "Ajuste a campanha até ficar boa."

### Exemplo BOM:
```
1. Acesse o Gerenciador de Anúncios
2. Filtre a campanha "Apex – Global – Conquista – CBO"
3. Ordene por "Custo por compra – do maior para o menor"
4. Pause todos os anúncios com custo por compra maior que €25 nas últimas 48h (mín. 3 compras)
5. Duplique os criativos vencedores na nova campanha X
```

> Pergunta-teste: "Se eu sumir, alguém consegue fazer?" — Se sim, está bem escrito.

---

## PASSO 5 — COMO VALIDAR QUE O PROCESSO ESTÁ BOM

**Teste do novato:**
1. Escolha alguém que não domina o processo
2. Dá só o link do SOP e fala: "Segue isso aqui, tenta fazer sozinho."

Se a pessoa trava, precisa te chamar ou erra coisas básicas → **o processo está incompleto**.

Você ajusta até o novato conseguir reproduzir com segurança.

---

## PASSO 6 — ONDE GUARDAR TUDO

**Um único lugar oficial.** Estrutura padrão:

```
/sops/
├── TRF-01 – Criar campanha de teste global
├── TRF-02 – Criar campanha de escala
├── CRI-01 – Briefing de criativo
├── CRI-02 – Roteiro de criativo emocional
├── SUP-01 – Fluxo de atendimento WhatsApp
├── FIN-01 – Fechamento financeiro semanal
└── ...
```

**Padrão de código:**
- `TRF` = Tráfego
- `CRI` = Criativos
- `LOG` = Logística
- `SUP` = Suporte
- `FIN` = Financeiro
- `TEC` = Tech/Loja
- `CON` = Conteúdo/Marca

---

## PASSO 7 — COMO CONECTAR DOCUMENTAÇÃO COM AUTOMAÇÃO

Automação nada mais é do que:
> "Pegar um processo que já está claro e transformar em fluxo de máquina."

Com a documentação certa, você consegue:
- Ver claramente o que é humano (pensar, decidir) e o que é mecânico (copiar, colar, enviar)
- Passar para Tech/Tools: "Automatizar etapas 3, 5 e 7 desse SOP."

> Sem processo claro, o dev vira bombeiro. Com processo claro, o dev vira construtor de sistema.

---

## ROTINA MÍNIMA PARA MANTER VIVO

```
Toda semana:
[ ] Segunda: escolher 1–3 processos críticos para documentar
[ ] Sexta: revisar o que foi criado

Toda vez que algo dá errado:
[ ] "Isso aconteceu porque não tem processo ou porque o processo não foi seguido?"
    → Se não tem → CRIA
    → Se foi ignorado → ALINHA / TREINA
```
