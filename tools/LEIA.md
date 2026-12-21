# Ferramentas de conteúdo

`reels.js` gera vídeos verticais para Reels a partir das ilustrações de `index.html`.

```
node tools/reels.js config.json pasta-de-saida
```

Precisa de Node com Playwright e de `ffmpeg`. O formato do `config.json` está descrito no topo do arquivo.

# Fotos dos produtos

A vitrine mostra a ilustração de cada produto. Para trocar por uma foto:

1. Coloque a imagem na pasta `fotos/`, de preferência quadrada e em JPG ou WebP.
2. Registre em `fotos.json`, usando o id do produto que está na lista PRODUTOS de `index.html`:

```json
{
  "potes": {"src": "fotos/potes.jpg", "nota": "Imagem ilustrativa"}
}
```

`nota` é opcional e aparece como etiqueta sobre a foto. Use só fotos próprias ou com licença de uso; não copie imagens de lojas. Produto sem registro, ou com foto que não carrega, continua com a ilustração.
