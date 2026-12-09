const fs = require('fs');
const path = require('path');
const CSS_URL = /url\(\s*(["']?)([^"')]+)\1\s*\)/g;
const INLINE_LIMIT_BYTES = 1024;

class CssAssetReferencer {
  constructor(versioner, svgMinifier) {
    this.versioner = versioner;
    this.svgMinifier = svgMinifier;
  }

  before(content) {
    return content;
  }

  after(code, cssFile) {
    let inlined = 0;
    const result = code.replace(CSS_URL, (match, quote, url) => {
      const [file, hash] = url.split('#');
      if (!this.versioner.shouldVersion(file)) return match;

      if (!hash && file.endsWith('.svg')) {
        const src = path.resolve(path.dirname(cssFile), file);
        const svg = this.svgMinifier.optimize(fs.readFileSync(src, 'utf8'), src);
        if (Buffer.byteLength(svg) <= INLINE_LIMIT_BYTES) {
          inlined++;
          return `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[%#<>]/g, encodeURIComponent)}")`;
        }
      }
      return `url(${file}?v=${this.versioner.version}${hash ? '#' + hash : ''})`;
    });
    if (inlined) console.log(`${path.basename(cssFile)}: inlined ${inlined} small svg references`);
    return result;
  }
}
module.exports = CssAssetReferencer;
