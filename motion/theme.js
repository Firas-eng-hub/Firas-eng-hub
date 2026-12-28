// The Constellation identity: one place for colour. Used by the films (browser) and the SVG scripts (node).
globalThis.TH={
  bg:'#0d0620',     // night
  panel:'#1c0f45',  // raised night, for reading panels and empty cells
  main:'#8450ff',   // violet
  hot:'#dccbff',    // violet at full light
  hi:'#ffb48c',     // copper
  hiHot:'#ffe6d3',  // copper at full light
  fg:'#f6f1ff',     // text
  // the symbol: an F on the 16 points of a 16-QAM constellation
  on:(c,r)=>c===0||r===0||(r===2&&c<3)
};
