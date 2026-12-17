// page-agent ile karşılaştırma: aynı sayfada iki çıkarıcının LLM'e vereceği metni döndürür.
import { PageController } from "@page-agent/page-controller";
import { gorunurBloklariCikar } from "../tarayici/cikarici.js";

window.__kiyas = async () => {
  const pc = new PageController({ viewportExpansion: -1 });
  const pageAgent = await pc.updateTree();
  const bizim = gorunurBloklariCikar(document);
  return { pageAgent: String(pageAgent), bizim: bizim.bloklar.join("\n"), atlanan: bizim.atlanan };
};
