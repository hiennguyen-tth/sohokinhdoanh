/* Ghi file .xlsx thật, không cần thư viện: zip không nén + XML tối thiểu theo OOXML.
   tao([{ten, rong:[..], tieuDe:n, hang:[[ô,..],..]}]) -> Uint8Array
   Ô: chuỗi | số | {ngay:'YYYY-MM-DD'} | {dam: chuỗi|số} | null */
(function (g, f) { if (typeof module === 'object') module.exports = f(); else g.Xlsx = f(); })(this, function () {
  'use strict';
  var bang = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; bang[n] = c >>> 0; }
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = bang[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(tep) {
    var ma = new TextEncoder(), khuc = [], muc = [], vt = 0, dm = 0;
    function dau(kieu, t, viTri) {
      var tw = kieu === 2, b = new Uint8Array((tw ? 46 : 30) + t.ten.length), v = new DataView(b.buffer), o = 0;
      function h(x) { v.setUint16(o, x, true); o += 2; } function w(x) { v.setUint32(o, x, true); o += 4; }
      w(tw ? 0x02014b50 : 0x04034b50); if (tw) h(20); h(20); h(0x800); h(0); h(0); h(0x5C21); w(t.crc); w(t.d.length); w(t.d.length); h(t.ten.length); h(0);
      if (tw) { h(0); h(0); h(0); w(0); w(viTri); } b.set(t.ten, o); return b;
    }
    tep.forEach(function (x) {
      var t = { ten: ma.encode(x[0]), d: ma.encode(x[1]) }; t.crc = crc(t.d);
      var a = dau(1, t); muc.push(dau(2, t, vt)); khuc.push(a, t.d); vt += a.length + t.d.length;
    });
    muc.forEach(function (m) { khuc.push(m); dm += m.length; });
    var e = new Uint8Array(22), v = new DataView(e.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, muc.length, true); v.setUint16(10, muc.length, true); v.setUint32(12, dm, true); v.setUint32(16, vt, true); khuc.push(e);
    var ra = new Uint8Array(vt + dm + 22), p = 0; khuc.forEach(function (x) { ra.set(x, p); p += x.length; }); return ra;
  }
  function xml(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g, '$1').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cot(i) { var s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; }
  function soNgay(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5) + 25569; }
  function oXml(v, r, i) {
    var ref = ' r="' + cot(i) + (r + 1) + '"', dam = false;
    if (v == null || v === '') return '';
    if (typeof v === 'object' && 'ngay' in v) return '<c' + ref + ' s="2"><v>' + soNgay(v.ngay) + '</v></c>';
    if (typeof v === 'object') { v = v.dam; dam = true; }
    if (typeof v === 'number') return '<c' + ref + ' s="' + (dam ? 4 : 1) + '"><v>' + v + '</v></c>';
    return '<c' + ref + ' t="inlineStr"' + (dam ? ' s="3"' : '') + '><is><t xml:space="preserve">' + xml(v) + '</t></is></c>';
  }
  var DAU = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
  function tao(sheets) {
    var tep = [
      ['[Content_Types].xml', DAU + '<Types xmlns="' + P + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (_, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', DAU + '<Relationships xmlns="' + P + 'relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', DAU + '<workbook xmlns="' + M + '" xmlns:r="' + R + '"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + xml(s.ten.replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', DAU + '<Relationships xmlns="' + P + 'relationships">' + sheets.map(function (_, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', DAU + '<styleSheet xmlns="' + M + '"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ];
    sheets.forEach(function (s, i) {
      var h = s.tieuDe || 0;
      tep.push(['xl/worksheets/sheet' + (i + 1) + '.xml', DAU + '<worksheet xmlns="' + M + '"><sheetViews><sheetView workbookViewId="0"' + (i ? '' : ' tabSelected="1"') + '>' + (h ? '<pane ySplit="' + h + '" topLeftCell="A' + (h + 1) + '" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews><cols>' + s.rong.map(function (w, j) { return '<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + s.hang.map(function (d, r) { return '<row r="' + (r + 1) + '">' + d.map(function (v, j) { return oXml(v, r, j); }).join('') + '</row>'; }).join('') + '</sheetData></worksheet>']);
    });
    return zip(tep);
  }
  return { tao: tao, crc: crc };
});
