// Somente para a prévia local. Nunca servir o diretório pai ou arquivos privados.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const mime = {
  ".js":"text/javascript", ".css":"text/css", ".html":"text/html",
  ".webp":"image/webp", ".png":"image/png", ".jpg":"image/jpeg",
  ".svg":"image/svg+xml", ".woff2":"font/woff2", ".avif":"image/avif"
};
module.exports = (req,res) => {
  let file = new URL(req.url,"http://localhost").pathname;
  if (file.endsWith("/")) file += "index.html";
  const type = mime[path.extname(file)];
  const full = path.join(root,file);
  if (!type || !/^\/[a-zA-Z0-9_/-]+\.[a-z0-9]+$/.test(file) ||
      /^\/(tools|dados|painel)\//.test(file) || !fs.statSync(full,{throwIfNoEntry:false})?.isFile() ||
      !fs.realpathSync(full).startsWith(fs.realpathSync(root)+path.sep)) {
    res.writeHead(404); return res.end();
  }
  res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-store"});
  if(file==="/config.js") return res.end(fs.readFileSync(full,"utf8").replace(/const CHAT_IA = [^;]+;/, "const CHAT_IA = true;"));
  fs.createReadStream(full).on("error",()=>res.destroy()).pipe(res);
};
