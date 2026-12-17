/* Tail Trail storefront. Products, settings and orders come from the server API.
   Pages use real addresses (/p/<slug>, /c/<category>, /shop/dogs …) so search engines can index them. */
{
/* Animated, shaded dog and cat for the home-page banners. */
const DOGR=`<defs>
<radialGradient id="dgHead" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#f2c07a"/><stop offset=".55" stop-color="#d9964c"/><stop offset="1" stop-color="#a8652a"/></radialGradient>
<radialGradient id="dgBody" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#eab06a"/><stop offset=".6" stop-color="#cf8a42"/><stop offset="1" stop-color="#9a5a22"/></radialGradient>
<linearGradient id="dgEar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b46a2c"/><stop offset="1" stop-color="#7c4416"/></linearGradient>
<radialGradient id="dgMuz" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#fff1d8"/><stop offset="1" stop-color="#e9c48e"/></radialGradient>
<radialGradient id="dgEye" cx="40%" cy="40%" r="60%"><stop offset="0" stop-color="#8a4f22"/><stop offset=".7" stop-color="#3a1d0a"/><stop offset="1" stop-color="#140904"/></radialGradient>
<radialGradient id="dgNose" cx="40%" cy="30%" r="70%"><stop offset="0" stop-color="#5a4a44"/><stop offset=".6" stop-color="#1c1410"/><stop offset="1" stop-color="#000"/></radialGradient>
<radialGradient id="dgBall" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#f4ff8a"/><stop offset=".7" stop-color="#cde62e"/><stop offset="1" stop-color="#93a812"/></radialGradient>
</defs>
<ellipse cx="112" cy="232" rx="72" ry="8" fill="#000" opacity=".16"/>
<ellipse class="bsh" cx="30" cy="231" rx="12" ry="3" fill="#000" opacity=".2"/>
<g class="ball"><circle cx="30" cy="214" r="14" fill="url(#dgBall)"/><path d="M18 206c8 4 8 14 0 18M42 206c-8 4-8 14 0 18" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/></g>
<path class="tail" d="M146 194C176 188 192 160 197 126c2-12-10-14-12-3-5 28-18 48-42 56z" fill="url(#dgEar)"/>
<g class="bod"><path d="M68 232c-8-42 4-82 44-92 40 10 52 50 44 92z" fill="url(#dgBody)"/>
<path d="M92 150c8 20 30 20 38 0 3 32-8 58-19 62-11-4-22-30-19-62z" fill="#fbe3b6" opacity=".95"/>
<path d="M100 170l4 10M120 170l-4 10M106 190l4 8M116 190l-4 8" stroke="#e2b77c" stroke-width="2" stroke-linecap="round"/>
<path d="M82 172c-4 28-4 46-2 58h20c0-20 0-40-2-58z" fill="#c98540"/>
<ellipse cx="90" cy="229" rx="14" ry="7" fill="#e6ac66"/>
<path d="M86 226v5M92 226v5" stroke="#a8652a" stroke-width="1.6" stroke-linecap="round"/>
<g class="legr"><path d="M140 172c4 28 4 46 2 58h-20c0-20 0-40 2-58z" fill="#c98540"/><ellipse cx="132" cy="229" rx="14" ry="7" fill="#e6ac66"/><path d="M128 226v5M134 226v5" stroke="#a8652a" stroke-width="1.6" stroke-linecap="round"/></g></g>
<g class="head"><path class="earl" d="M74 66C52 74 44 110 54 136c6 12 20 8 24-6 5-20 9-44 6-62z" fill="url(#dgEar)"/>
<path class="earr" d="M146 66c22 8 30 44 20 70-6 12-20 8-24-6-5-20-9-44-6-62z" fill="url(#dgEar)"/>
<ellipse cx="110" cy="88" rx="41" ry="39" fill="url(#dgHead)"/>
<path d="M103 50c4 20 10 20 14 0-4-3-10-3-14 0z" fill="#ffe0a8" opacity=".55"/>
<path d="M80 76c4-4 10-6 14-4M140 76c-4-4-10-6-14-4" stroke="#8a4f1c" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>
<g class="eyes"><circle cx="94" cy="88" r="7.5" fill="url(#dgEye)"/><circle cx="126" cy="88" r="7.5" fill="url(#dgEye)"/>
<g class="pup"><circle cx="94" cy="88" r="3.6" fill="#050302"/><circle cx="126" cy="88" r="3.6" fill="#050302"/><circle cx="91.6" cy="85.4" r="2" fill="#fff"/><circle cx="123.6" cy="85.4" r="2" fill="#fff"/><circle cx="96.5" cy="90.5" r=".9" fill="#fff" opacity=".7"/><circle cx="128.5" cy="90.5" r=".9" fill="#fff" opacity=".7"/></g></g>
<ellipse class="lid" cx="94" cy="88" rx="8.6" ry="8.6" fill="#cf8c44"/><ellipse class="lid" cx="126" cy="88" rx="8.6" ry="8.6" fill="#cf8c44"/>
<g class="hap"><ellipse cx="94" cy="88" rx="9.6" ry="9.6" fill="#d38f46"/><ellipse cx="126" cy="88" rx="9.6" ry="9.6" fill="#d38f46"/><path d="M86.5 91q7.5-9 15 0M118.5 91q7.5-9 15 0" stroke="#2a160a" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cx="82" cy="104" rx="6.5" ry="3.6" fill="#ff7b84" opacity=".55"/><ellipse cx="138" cy="104" rx="6.5" ry="3.6" fill="#ff7b84" opacity=".55"/></g>
<ellipse cx="110" cy="113" rx="25" ry="19" fill="url(#dgMuz)"/>
<g class="tongue"><path d="M102 121c0 16 16 16 16 0z" fill="#ef6f7d"/><path d="M110 122v9" stroke="#c94a5a" stroke-width="1.4"/></g>
<path d="M110 111v8M97 118c6 6 13 4 13 1 0 3 7 5 13-1" stroke="#3a2416" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="M99 102c0-8 22-8 22 0 0 7-8 10-11 10s-11-3-11-10z" fill="url(#dgNose)"/><ellipse cx="105" cy="99" rx="4" ry="2" fill="#fff" opacity=".45"/>
<g fill="#7a4a24" opacity=".55"><circle cx="96" cy="115" r=".9"/><circle cx="99" cy="119" r=".9"/><circle cx="124" cy="115" r=".9"/><circle cx="121" cy="119" r=".9"/></g></g>
<path d="M79 134c15 14 47 14 62 0l2 8c-16 15-50 15-66 0z" fill="#e0392f"/><path d="M80 136c15 12 45 12 60 0" stroke="#ff7b6e" stroke-width="1.2" fill="none" opacity=".7"/>
<g class="tag"><path d="M110 146v4" stroke="#b88a1a" stroke-width="2"/><circle cx="110" cy="156" r="7" fill="#ffcf3f"/><circle cx="108" cy="154" r="2.2" fill="#fff" opacity=".6"/><path d="M107 158h6" stroke="#b88a1a" stroke-width="1.2"/></g>`;

const CATR=`<defs>
<radialGradient id="ctHead" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#b9c4c8"/><stop offset=".6" stop-color="#8a979c"/><stop offset="1" stop-color="#5f6b70"/></radialGradient>
<radialGradient id="ctBody" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#a8b3b7"/><stop offset=".6" stop-color="#7e8b90"/><stop offset="1" stop-color="#525d62"/></radialGradient>
<radialGradient id="ctEye" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#e9f57a"/><stop offset=".55" stop-color="#9fcf3a"/><stop offset="1" stop-color="#4e7d1c"/></radialGradient>
<linearGradient id="ctFea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a9a"/><stop offset=".5" stop-color="#ffc845"/><stop offset="1" stop-color="#4ec3d8"/></linearGradient>
</defs>
<ellipse cx="110" cy="232" rx="70" ry="8" fill="#000" opacity=".16"/>
<g class="toy"><path d="M182 -20v106" stroke="#6b5a4a" stroke-width="1.6"/><path d="M182 86c-10 8-12 26-4 36 8-6 12-22 4-36z" fill="url(#ctFea)"/><path d="M182 86c10 8 10 24 2 34" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/><circle cx="182" cy="86" r="3" fill="#ff4d6d"/></g>
<g class="tail"><path d="M146 218c42-2 60-30 52-62-3-12-14-11-12 1 6 26-6 44-42 46z" fill="url(#ctBody)"/>
<path d="M186 172l10-3M189 186l9 2M180 200l7 5" stroke="#4d585d" stroke-width="3" stroke-linecap="round"/></g>
<g class="bod"><path d="M72 232c-8-38 6-74 38-84 32 10 46 46 38 84z" fill="url(#ctBody)"/>
<path d="M96 160c8 18 20 18 28 0 4 30-4 54-14 58-10-4-18-28-14-58z" fill="#eef2f3"/>
<path d="M80 176c6 2 10 6 12 12M80 196c6 2 10 6 12 10M140 196c-6 2-10 6-12 12" stroke="#4d585d" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>
<path d="M88 182c-2 26-2 38 0 50h16c0-18 0-34-2-50z" fill="#7e8b90"/><ellipse cx="96" cy="230" rx="11" ry="6" fill="#eef2f3"/>
<ellipse cx="128" cy="230" rx="11" ry="6" fill="#eef2f3"/></g>
<ellipse cx="110" cy="146" rx="30" ry="18" fill="url(#ctBody)"/><g class="bat"><path d="M122 186c10-18 22-34 30-50" stroke="#7e8b90" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M126 176l8-6M132 166l8-6" stroke="#4d585d" stroke-width="2.6" stroke-linecap="round"/><circle cx="153" cy="134" r="9.5" fill="#eef2f3"/><g fill="#f2a5b0"><circle cx="153" cy="136" r="3"/><circle cx="148" cy="130" r="1.6"/><circle cx="153" cy="128" r="1.6"/><circle cx="158" cy="130" r="1.6"/></g></g>
<g transform="translate(0 14)"><g class="head"><g class="earl"><path d="M74 76l4-48 28 28z" fill="#7e8b90"/><path d="M80 64l2-26 18 18z" fill="#f2a5b0"/></g>
<g class="earr"><path d="M146 76l-4-48-28 28z" fill="#7e8b90"/><path d="M140 64l-2-26-18 18z" fill="#f2a5b0"/></g>
<ellipse cx="110" cy="90" rx="39" ry="35" fill="url(#ctHead)"/><ellipse cx="110" cy="104" rx="35" ry="22" fill="url(#ctHead)"/>
<path d="M100 58l3 14M110 56v16M120 58l-3 14M74 92l10 2M74 100h10M146 92l-10 2M146 100h-10" stroke="#4d585d" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<ellipse cx="110" cy="110" rx="18" ry="12" fill="#f2f4f5"/>
<g class="eyes"><path d="M84 90c4-8 18-8 22 0-4 8-18 8-22 0z" fill="url(#ctEye)"/><path d="M114 90c4-8 18-8 22 0-4 8-18 8-22 0z" fill="url(#ctEye)"/>
<g class="pup"><ellipse class="slit" cx="95" cy="90" rx="2.2" ry="6.4" fill="#0a0d06"/><ellipse class="slit" cx="125" cy="90" rx="2.2" ry="6.4" fill="#0a0d06"/><circle cx="92.6" cy="87.4" r="1.6" fill="#fff"/><circle cx="122.6" cy="87.4" r="1.6" fill="#fff"/></g>
<path d="M84 90c4-8 18-8 22 0M114 90c4-8 18-8 22 0" stroke="#2b3336" stroke-width="1.4" fill="none"/></g>
<ellipse class="lid" cx="95" cy="88" rx="12" ry="7" fill="#8f9ca1"/><ellipse class="lid" cx="125" cy="88" rx="12" ry="7" fill="#8f9ca1"/>
<g class="hap"><ellipse cx="95" cy="90" rx="12.6" ry="8.6" fill="#8f9ca1"/><ellipse cx="125" cy="90" rx="12.6" ry="8.6" fill="#8f9ca1"/><path d="M86 93q9-11 18 0M116 93q9-11 18 0" stroke="#2b3336" stroke-width="3.2" stroke-linecap="round" fill="none"/><ellipse cx="82" cy="106" rx="6" ry="3.4" fill="#ff8ca0" opacity=".6"/><ellipse cx="138" cy="106" rx="6" ry="3.4" fill="#ff8ca0" opacity=".6"/></g>
<path d="M105 102h10l-5 6z" fill="#e88a9a"/><path d="M110 108v4M104 114c3 2 6 0 6-2 0 2 3 4 6 2" stroke="#4d585d" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<g class="whisk" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".9"><path d="M96 108l-30-6M96 112l-30 2M96 116l-28 8M124 108l30-6M124 112l30 2M124 116l28 8"/></g></g></g>`;

/* Side-view walking dog and cat (facing right, ground at y=182) and the engine that moves them.
   Legs are two-part rigs (thigh + lower leg) driven by a 4-beat walk cycle tied to distance travelled,
   so the feet never slide and the legs slow down and settle as a pet comes to a stop. */
const WLEG=(x,y,o,front,c1,c2,w1,w2,pr)=>`<g data-leg="${front?'f':'h'}" data-x="${x}" data-y="${y}" data-k="29" data-o="${o}"><path d="M${x} ${y}v29" stroke="${c1}" stroke-width="${w1}" stroke-linecap="round"/><g class="lo"><path d="M${x} ${y+29}V176" stroke="${c1}" stroke-width="${w2}" stroke-linecap="round"/><ellipse cx="${x+3}" cy="178.5" rx="${pr}" ry="${pr*.56}" fill="${c2}"/></g></g>`;
const WDOG=`<defs>
<linearGradient id="wdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eab06a"/><stop offset=".62" stop-color="#cf8a42"/><stop offset="1" stop-color="#a8652a"/></linearGradient>
<radialGradient id="wdH" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f2c07a"/><stop offset=".6" stop-color="#d9964c"/><stop offset="1" stop-color="#a8652a"/></radialGradient>
<linearGradient id="wdE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b46a2c"/><stop offset="1" stop-color="#7c4416"/></linearGradient>
<radialGradient id="wdM" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fff1d8"/><stop offset="1" stop-color="#e9c48e"/></radialGradient>
</defs>
<ellipse cx="136" cy="183" rx="84" ry="7" fill="#000" opacity=".16"/>
<g class="wb">
<path class="wt" d="M56 100C34 92 24 72 30 52c3-8 11-7 10 1-3 16 4 32 20 40z" fill="url(#wdE)"/>
${WLEG(96,120,.5,0,'#9a5a22','#8a4f1e',16,11,8)}${WLEG(150,122,.75,1,'#9a5a22','#8a4f1e',13,10,8)}
<path d="M50 104C52 80 92 70 128 72c26 1 44 4 54 18 10 16 6 40-10 48-28 10-84 10-108 2C46 136 46 118 50 104z" fill="url(#wdB)"/>
<path d="M74 140c26 6 66 6 94-2" stroke="#9a5a22" stroke-width="2.4" opacity=".28" fill="none" stroke-linecap="round"/>
${WLEG(82,122,0,0,'#c98540','#e6ac66',18,12,9)}${WLEG(162,124,.25,1,'#c98540','#e6ac66',14,11,9)}
<ellipse cx="80" cy="114" rx="27" ry="25" fill="url(#wdB)"/>
<path d="M62 100c8-10 24-12 34-6" stroke="#f6cf92" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>
<ellipse cx="160" cy="112" rx="18" ry="22" fill="url(#wdB)"/>
<path d="M150 96c6-22 26-36 44-34l10 28c-14 8-32 18-46 22z" fill="url(#wdB)"/>
<path d="M170 92c16 4 22 26 10 44-8-12-12-30-10-44z" fill="#fbe3b6"/>
<path d="M172 72c8 14 20 22 34 20l-1 8c-16 2-30-6-39-22z" fill="#e0392f"/><circle cx="192" cy="101" r="4.6" fill="#ffcf3f"/><circle cx="190.6" cy="99.6" r="1.5" fill="#fff" opacity=".6"/>
<g class="wh">
<path d="M204 40c9 0 13 10 9 21-3-4-8-8-13-10z" fill="#7c4416"/>
<ellipse cx="200" cy="60" rx="25" ry="23" fill="url(#wdH)"/>
<path d="M212 54c14-4 30 0 32 12 1 10-10 14-24 14-10 0-16-6-16-14z" fill="url(#wdM)"/>
<ellipse cx="241" cy="61" rx="6.5" ry="5.2" fill="#1c1410"/><ellipse cx="239" cy="59" rx="2.4" ry="1.4" fill="#fff" opacity=".5"/>
<path class="wtg" d="M223 73c0 10 4 15 9 15s6-6 4-14z" fill="#ef6f7d"/>
<path d="M241 68c-4 6-14 8-23 4" stroke="#3a2416" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="M207 44q6-3 11 0" stroke="#8a4f1c" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
<g class="weye"><circle cx="213" cy="52" r="4.8" fill="#2a160a"/><circle cx="214.5" cy="50.5" r="1.7" fill="#fff"/></g>
<g class="hap"><path d="M208 53q5.5-6.5 11 0" stroke="#2a160a" stroke-width="2.8" fill="none" stroke-linecap="round"/><ellipse cx="216" cy="66" rx="5" ry="3" fill="#ff7b84" fill-opacity=".55"/></g>
<path class="we" d="M186 42c-14 2-21 24-13 42 4 8 14 7 16-3 2-12 3-26-3-39z" fill="url(#wdE)"/>
</g></g>`;
const WCAT=`<defs>
<linearGradient id="wcB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8b3b7"/><stop offset=".62" stop-color="#7e8b90"/><stop offset="1" stop-color="#5a666b"/></linearGradient>
<radialGradient id="wcH" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#b9c4c8"/><stop offset=".6" stop-color="#8a979c"/><stop offset="1" stop-color="#5f6b70"/></radialGradient>
<radialGradient id="wcE" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#e9f57a"/><stop offset=".6" stop-color="#9fcf3a"/><stop offset="1" stop-color="#4e7d1c"/></radialGradient>
</defs>
<ellipse cx="126" cy="183" rx="80" ry="7" fill="#000" opacity=".16"/>
<g class="wb">
<g class="wt"><path d="M58 108C30 106 14 82 20 52c2-10 12-9 11 1-4 22 6 42 30 46z" fill="url(#wcB)"/><path d="M21 68l9 2M23 84l9-2M33 98l6-7" stroke="#4d585d" stroke-width="3" stroke-linecap="round"/></g>
${WLEG(98,124,.5,0,'#5f6b70','#c9d1d4',12,9,7)}${WLEG(150,126,.75,1,'#5f6b70','#c9d1d4',10,8,7)}
<path d="M54 112c2-22 40-30 84-28 24 1 40 6 46 20 6 16-2 32-18 36-30 6-76 6-100 0-12-4-14-16-12-28z" fill="url(#wcB)"/>
<path d="M86 88l4 12M104 86l2 13M122 86v13M140 88l-2 12" stroke="#4d585d" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>
${WLEG(84,126,0,0,'#7e8b90','#eef2f3',13,10,8)}${WLEG(162,128,.25,1,'#7e8b90','#eef2f3',11,9,8)}
<ellipse cx="82" cy="120" rx="24" ry="22" fill="url(#wcB)"/>
<path d="M70 110c6 2 10 8 11 14M66 124c6 2 9 6 10 10" stroke="#4d585d" stroke-width="3" stroke-linecap="round" fill="none" opacity=".5"/>
<ellipse cx="160" cy="118" rx="15" ry="19" fill="url(#wcB)"/>
<path d="M152 102c6-18 20-28 34-26l6 24c-12 6-26 12-36 14z" fill="url(#wcB)"/>
<path d="M170 102c12 6 14 24 4 34-6-10-8-24-4-34z" fill="#eef2f3"/>
<g class="wh">
<path d="M198 64l12-26 4 31z" fill="#5f6b70"/>
<ellipse cx="194" cy="80" rx="23" ry="20" fill="url(#wcH)"/>
<ellipse cx="211" cy="88" rx="11" ry="8" fill="#f2f4f5"/>
<g class="we"><path d="M176 68l2-31 18 22z" fill="#7e8b90"/><path d="M180 62l1-17 10 13z" fill="#f2a5b0"/></g>
<path d="M186 64l2 8M194 62v9" stroke="#4d585d" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>
<g class="weye"><path d="M198 77c3-5 11-5 13 0-2 5-10 5-13 0z" fill="url(#wcE)"/><ellipse cx="205" cy="77" rx="1.4" ry="3.6" fill="#0a0d06"/><circle cx="203.4" cy="75.4" r="1" fill="#fff"/></g>
<g class="hap"><path d="M198 79q6.5-7 13 0" stroke="#2b3336" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="206" cy="91" rx="4.5" ry="2.6" fill="#ff8ca0" fill-opacity=".6"/></g>
<path d="M218 83h5l-2.5 3z" fill="#e88a9a"/><path d="M220.5 86c-1 3-5 4-8 2" stroke="#4d585d" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<g stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".9"><path d="M211 88l27-4M211 91l27 2M211 94l23 7"/></g>
</g></g>`;
const WP={dog:{ax:136,hx:186,hy:80,tx:56,ty:98,ex:186,ey:44},cat:{ax:126,hx:182,hy:94,tx:58,ty:106,ex:186,ey:60}};
const STRIDE=50; // walker units of ground covered per full leg cycle
function mkWalker(root,kind,svg){
 const wk=root.querySelector('.wk'),q=c=>wk.querySelector(c);
 return {kind,svg,wk,st:root.querySelector('.st'),P:WP[kind],bb:q('.wb'),hd:q('.wh'),tl:q('.wt'),er:q('.we'),tg:q('.wtg'),
  legs:[...wk.querySelectorAll('[data-leg]')].map(g=>({g,lo:g.querySelector('.lo'),x:+g.dataset.x,y:+g.dataset.y,k:+g.dataset.k,o:+g.dataset.o,f:g.dataset.leg==='f'})),
  x:0,y:0,s:1,dir:1,sq:1,wo:1,so:0,ss:1,ph:0,mv:0,happy:false,steps:[],i:0,el:0,dur:0};
}
function posePet(a,t){
 const m=a.mv,ph=a.ph,P=a.P,r=v=>v.toFixed(2);
 for(const L of a.legs){const th=2*Math.PI*((ph+L.o)%1);
  L.g.setAttribute('transform',`rotate(${r(-27*m*Math.cos(th))} ${L.x} ${L.y})`);
  L.lo.setAttribute('transform',`rotate(${r(m*(L.f?42:30)*Math.max(0,-Math.sin(th)))} ${L.x} ${L.y+L.k})`)}
 a.bb.setAttribute('transform',`translate(0 ${r(-m*2.4*(.5+.5*Math.cos(4*Math.PI*ph)))})`);
 const idle=a.happy?7*Math.sin(t/240):2.5*Math.sin(t/900);
 a.hd.setAttribute('transform',`rotate(${r(m*2.6*Math.sin(4*Math.PI*ph+.9)+(1-m)*idle)} ${P.hx} ${P.hy})`);
 a.tl.setAttribute('transform',`rotate(${r((a.happy?20:11)*Math.sin(t/(a.happy?105:(m>.3?170:320))))} ${P.tx} ${P.ty})`);
 if(a.er)a.er.setAttribute('transform',`rotate(${r(m*7*Math.sin(4*Math.PI*ph+1.4)+(a.happy?5*Math.sin(t/240+1):0))} ${P.ex} ${P.ey})`);
 if(a.tg)a.tg.setAttribute('transform',`translate(0 ${r(1.3*Math.sin(t/110))})`);
 if(a.wk.classList.contains('happy')!==a.happy)a.wk.classList.toggle('happy',a.happy);
 const [X,Y,S]=a.fix||[a.x,a.y,a.s];
 if(a.fix)a.svg.style.transform=`translate3d(${r(a.x)}px,0,0)`;
 a.wk.setAttribute('transform',`translate(${r(X)} ${r(Y)}) scale(${(a.dir*S*a.sq).toFixed(4)} ${S.toFixed(4)}) translate(${-P.ax} -182)`);
 a.wk.style.opacity=r(a.wo);
 if(a.st){a.st.style.opacity=r(a.so);a.st.style.transform=a.ss===1?'':`scale(${r(a.ss)})`}
}
const ease=f=>f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
const lerp=(a,b,f)=>a+(b-a)*f;
/* Steps: walk {to:a=>[x,y,s], d:ms|null (null = natural pace), fin, fout}, turn {to:'sit'|'walk', dir}, sit {d}, stand {d, on, off},
   flip {dir}, wait {d}, set {fn} */
function stepPet(a,dt,t){
 const S=a.steps[a.i];
 if(a.el===0){
  if(S.t==='walk'){a.f0=[a.x,a.y,a.s];a.f1=S.to(a);const dist=Math.hypot(a.f1[0]-a.f0[0],a.f1[1]-a.f0[1]);a.dur=S.d||Math.max(600,dist/a.speed(a)*1000);a.vavg=dist/a.dur*1000}
  else if(S.t==='turn'){a.dur=560;if(S.to==='walk'&&S.dir)a.dir=S.dir;if(S.to==='sit'&&a.st){a.st.classList.remove('on');void a.st.getBoundingClientRect();a.st.classList.add('on')}}
  else if(S.t==='flip'){a.dur=420;a.fd=S.dir}
  else if(S.t==='set'){S.fn(a);a.dur=0}
  else a.dur=S.d;
  if(S.t==='stand'){a.happy=true;S.on&&S.on(a)}
 }
 a.el+=dt;const f=a.dur?Math.min(1,a.el/a.dur):1;
 if(S.t==='walk'){
  const e=ease(f),nx=lerp(a.f0[0],a.f1[0],e),ny=lerp(a.f0[1],a.f1[1],e),ns=lerp(a.f0[2],a.f1[2],e);
  const d=Math.hypot(nx-a.x,ny-a.y),sp=d/Math.max(dt,1)*1000,stride=STRIDE*(a.fix?a.fix[2]*a.svg.clientWidth/220:ns);
  a.ph=(a.ph+d/stride)%1;a.x=nx;a.y=ny;a.s=ns;
  const tgt=Math.min(1,sp/(Math.max(a.vavg,.001)*.55));a.mv+=(tgt-a.mv)*Math.min(1,dt/140);
  if(S.fin)a.wo=Math.min(1,a.el/500);if(S.fout)a.wo=Math.min(1,Math.max(0,(a.dur-a.el)/500));
 }else{
  a.mv+=(0-a.mv)*Math.min(1,dt/120);
  if(S.t==='turn'){const k=ease(f);
   if(S.to==='sit'){a.wo=1-k;a.sq=lerp(1,.45,k);a.so=k;a.ss=lerp(.94,1,k)}
   else{a.wo=k;a.sq=lerp(.45,1,k);a.so=1-k;if(f>=1&&a.st)a.st.classList.remove('on')}}
  else if(S.t==='flip'){if(f<.5)a.sq=1-2*f;else{if(a.dir!==a.fd)a.dir=a.fd;a.sq=2*f-1}}
  else if(S.t==='wait')a.wo=0;
 }
 if(f>=1){if(S.t==='stand'){a.happy=false;S.off&&S.off(a)}a.i=(a.i+1)%a.steps.length;a.el=0}
}
const STAGES=[];let praf=0,plast=0;
function petLoop(now){
 const dt=plast?Math.min(50,now-plast):16;plast=now;let any=false;
 for(let k=STAGES.length-1;k>=0;k--){const s=STAGES[k];
  if(!s.el.isConnected){pio.unobserve(s.el);STAGES.splice(k,1);continue}
  if(!s.vis)continue;any=true;
  for(const a of s.pets){stepPet(a,dt,now);posePet(a,now)}s.after&&s.after(s,now)}
 if(any)praf=requestAnimationFrame(petLoop);else{praf=0;plast=0}
}
const pio=new IntersectionObserver(es=>{for(const e of es){if(e.target._stage)e.target._stage.vis=e.isIntersecting}if(!praf&&!document.hidden)praf=requestAnimationFrame(petLoop)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!praf){plast=0;praf=requestAnimationFrame(petLoop)}});
function addStage(el,pets,after){const s={el,pets,after,vis:false};el._stage=s;STAGES.push(s);
 if(RM){for(const a of pets){a.mv=0;posePet(a,0)}return}
 pio.observe(el)}

/* Paw-trail and click effects (desktop with a mouse; off for reduced motion) */
const PAWSVG='<svg viewBox="0 0 24 24"><ellipse cx="12" cy="15.5" rx="5" ry="4.2"/><circle cx="5.8" cy="9.6" r="2.3"/><circle cx="9.6" cy="5.6" r="2.3"/><circle cx="14.4" cy="5.6" r="2.3"/><circle cx="18.2" cy="9.6" r="2.3"/></svg>';
function petFx(){
 if(RM||!matchMedia('(pointer:fine)').matches)return;
 const layer=document.createElement('div');layer.className='fxl';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
 let lx=0,ly=0,side=1,last=0;
 const spawn=(cls,x,y,html,style)=>{const e=document.createElement('i');e.className=cls;e.innerHTML=html;e.style.cssText=`left:${x}px;top:${y}px;${style||''}`;layer.appendChild(e);e.addEventListener('animationend',()=>e.remove(),{once:true});if(layer.childElementCount>60)layer.firstChild.remove()};
 addEventListener('pointermove',e=>{
  const dx=e.clientX-lx,dy=e.clientY-ly,d=Math.hypot(dx,dy),now=performance.now();
  if(d<46||now-last<55)return;
  const a=Math.atan2(dy,dx),nx=-Math.sin(a)*7*side,ny=Math.cos(a)*7*side;side=-side;lx=e.clientX;ly=e.clientY;last=now;
  if(e.target.closest('input,textarea,select,.chat,.dr'))return;
  spawn('fxp',e.clientX+nx,e.clientY+ny,PAWSVG,`--r:${a*180/Math.PI+90}deg`);
 },{passive:true});
 addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('input,textarea,select'))return;
  spawn('fxr',e.clientX,e.clientY,'');
  const ico=[PAWSVG,ic('heart'),PAWSVG,ic('star'),PAWSVG,ic('heart'),PAWSVG,ic('treats')];
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.random()*.5,r=36+Math.random()*26;
   spawn('fxb c'+(i%3),e.clientX,e.clientY,ico[i],`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;--s:${.7+Math.random()*.5};--r:${Math.random()*80-40}deg`)}
 });
 // banner pets look at the pointer
 addEventListener('pointermove',e=>{for(const svg of document.querySelectorAll('.pbn svg.pz,.fscene svg.pz')){const b=svg.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height*.36,dx=e.clientX-cx,dy=e.clientY-cy,m=Math.hypot(dx,dy)||1,k=Math.min(1,m/300);
  svg.querySelector('.pup').style.transform=`translate(${(dx/m*2.4*k).toFixed(2)}px,${(dy/m*2*k).toFixed(2)}px)`}},{passive:true});
}
/* Copies of the pet drawings need their own gradient ids */
let uid=0;const nid=()=>'u'+(++uid);
/* wraps a pet so it can walk in from the back, sit, nod and wave (see .act in pro.css) */
const actor=svg=>svg.replace('</defs>','</defs><g class="actor"><g class="bob">')+'</g></g>';
const petHead=(kind,cls='')=>`<svg class="pz p${kind} ph ${cls}" viewBox="${kind==='cat'?'60 34 100 106':'48 42 124 112'}" aria-hidden="true">${sfx(kind==='cat'?CATR:DOGR,nid())}</svg>`;
const petBody=(kind,cls='')=>`<svg class="pz p${kind} ${cls}" viewBox="0 0 220 240" aria-hidden="true">${sfx(kind==='cat'?CATR:DOGR,nid())}</svg>`;
/* logo badge: a dog and a cat run in from the back, play together and run off again, on a loop */
const logoAnim=()=>{const k=nid();return `<svg class="pz lgo" width="46" height="46" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="lc${k}"><circle cx="50" cy="50" r="50"/></clipPath><radialGradient id="lb${k}" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ff7a63"/><stop offset="1" stop-color="#e2392e"/></radialGradient></defs>
<circle cx="50" cy="50" r="50" fill="url(#lb${k})"/><g clip-path="url(#lc${k})"><g class="lgp" transform="translate(-10 -6) scale(3)">${paw(20,21,1,'#fff')}</g>
<g class="wk lwd">${sfx(WDOG,'d'+k)}</g><g class="wk lwc">${sfx(WCAT,'c'+k)}</g>
<path class="lgh" d="M51 44s-7-4.4-9.2-8.8C40.4 32 42.4 28.4 46 28.4c2 0 3.4 1.1 5 2.9 1.6-1.8 3-2.9 5-2.9 3.6 0 5.6 3.6 4.2 6.8C58 39.6 51 44 51 44z" fill="#fff"/>
<path class="lgh2" d="M36 36s-4-2.5-5.2-5c-.8-1.8.3-3.9 2.3-3.9 1.1 0 1.9.6 2.9 1.7.9-1 1.7-1.7 2.8-1.7 2 0 3.2 2 2.4 3.9C40 33.5 36 36 36 36z" fill="#ffd24d"/></g></svg>`};
const HEARTS=n=>[...Array(n)].map((_,i)=>`<i style="--x:${8+i*84/n}%;--d:${2.6+i%3*.7}s;--dl:${-i*.45}s;--s:${.55+i%3*.2}">${HEART}</i>`).join('');
const sfx=(svg,s)=>svg.replace(/id="([^"]+)"/g,`id="$1${s}"`).replace(/url\(#([^)]+)\)/g,`url(#$1${s})`);
const petKind=p=>p&&p.pet==='cat'?'cat':p&&p.pet==='dog'?'dog':(Math.random()<.5?'cat':'dog');
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
/* Footer: a little scene with the animated dog and cat */
function footerFx(){
 const f=$('footer.ft');if(!f||f.querySelector('.fscene'))return;
 const hearts=[...Array(10)].map((_,i)=>`<i style="--x:${i<5?8+i*4:72+(i-5)*4}%;--d:${3.5+Math.random()*2.5}s;--dl:${-Math.random()*6}s;--s:${.6+Math.random()*.7}">${i%3?HEART:PAWSVG}</i>`).join('');
 f.insertAdjacentHTML('afterbegin',`<div class="fscene" aria-hidden="true"><div class="w fsw">
  <svg class="pz pdog fdog stage" viewBox="0 0 220 240" style="--sd:5.4s"><g class="st">${sfx(DOGR,'F')}</g><g class="wk">${sfx(WDOG,nid())}</g></svg>
  <div class="ftalk"><b>Happy pets, happy homes</b><span>${HEART} Loved by dogs &amp; cats across Canada ${HEART}</span></div>
  <svg class="pz pcat fcat stage" viewBox="0 0 220 240" style="--sd:5.4s"><g class="st">${sfx(CATR,'F')}</g><g class="wk">${sfx(WCAT,nid())}</g></svg>
  <div class="fhearts">${hearts}</div></div><div class="fground"></div></div>`);
}
/* Hero banners: each pet walks in from the back, turns and sits, smiles, nods and waves, then turns and walks away */
function heroPets(){
 const cfg=[['hdog','dog',[58,190,.34],[112,234,.84],1,0],['hcat','cat',[166,190,.34],[110,234,.84],-1,2]];
 for(const [id,kind,back,front,dir,start] of cfg){
  const el=document.getElementById(id);if(!el||el._stage)continue;
  const a=mkWalker(el,kind,el);el.style.setProperty('--sd','7.6s');
  a.steps=[{t:'walk',to:()=>front,d:4800,fin:1},{t:'turn',to:'sit'},{t:'sit',d:7600},{t:'turn',to:'walk',dir:-dir},{t:'walk',to:()=>back,d:4800,fout:1},{t:'wait',d:1300},{t:'set',fn:a=>{a.dir=dir;[a.x,a.y,a.s]=back;a.wo=0}}];
  a.dir=dir;
  if(start===0||RM){[a.x,a.y,a.s]=RM?front:back;a.wo=0;a.so=RM?1:0}
  else{[a.x,a.y,a.s]=front;a.wo=0;a.so=1;a.st.classList.add('on')}
  a.i=RM?2:start;addStage(el,[a]);
 }
}
/* Footer: dog and cat sit on opposite sides, then walk to the middle, greet each other, carry on to the other side and sit again */
function footerPets(f){
 const fsw=f.querySelector('.fsw'),ds=f.querySelector('.fdog'),cs=f.querySelector('.fcat');if(!ds||ds._stage)return;
 const pad=()=>parseFloat(getComputedStyle(fsw).paddingLeft)||16,pw=()=>ds.clientWidth||150,W=()=>fsw.clientWidth;
 const L=()=>pad(),R=()=>W()-pad()-pw(),mL=()=>W()/2-pw()*.9,mR=()=>W()/2-pw()*.12;
 const hearts=()=>{const h=document.createElement('div');h.className='ghrt';h.innerHTML=[...Array(7)].map((_,i)=>`<i style="--x:${(i-3)*16}px;--s:${.7+Math.random()*.6};--dl:${i*.12}s">${i%3?HEART:PAWSVG}</i>`).join('');f.querySelector('.fscene').appendChild(h);setTimeout(()=>h.remove(),2600)};
 const mk=(svg,kind)=>{const a=mkWalker(svg,kind,svg);a.fix=[110,234,.84];a.speed=a=>STRIDE*.84*a.svg.clientWidth/220*1.6;return a};
 const d=mk(ds,'dog'),c=mk(cs,'cat'),sit={t:'sit',d:5400},hi=on=>({t:'stand',d:2800,on});
 const go=x=>({t:'walk',to:()=>[x(),0,1]});
 d.steps=[sit,{t:'turn',to:'walk',dir:1},go(mL),hi(hearts),go(R),{t:'turn',to:'sit'},sit,{t:'turn',to:'walk',dir:-1},go(mR),hi(hearts),go(L),{t:'turn',to:'sit'}];
 c.steps=[sit,{t:'turn',to:'walk',dir:-1},go(mR),hi(),go(L),{t:'turn',to:'sit'},sit,{t:'turn',to:'walk',dir:1},go(mL),hi(),go(R),{t:'turn',to:'sit'}];
 d.x=L();c.x=R();for(const a of [d,c]){a.s=1;a.wo=0;a.so=1;a.st.classList.add('on')}
 addStage(f.querySelector('.fscene'),[d,c]);
}
/* Logo badge: the dog and the cat walk in, meet nose to nose, play, then turn and walk off */
function logoPets(){
 for(const el of document.querySelectorAll('svg.lgo')){if(el._stage)continue;
  const d=mkWalker(el.querySelector('.lwd').parentNode,'dog',el),c=mkWalker(el.querySelector('.lwc').parentNode,'cat',el);
  d.wk=el.querySelector('.lwd');c.wk=el.querySelector('.lwc');
  for(const [a,w] of [[d,d.wk],[c,c.wk]]){const q=x=>w.querySelector(x);Object.assign(a,{bb:q('.wb'),hd:q('.wh'),tl:q('.wt'),er:q('.we'),tg:q('.wtg'),st:null,legs:[...w.querySelectorAll('[data-leg]')].map(g=>({g,lo:g.querySelector('.lo'),x:+g.dataset.x,y:+g.dataset.y,k:+g.dataset.k,o:+g.dataset.o,f:g.dataset.leg==='f'}))})}
  const greet={on:()=>el.classList.add('greet'),off:()=>el.classList.remove('greet')};
  d.steps=[{t:'walk',to:()=>[30,80,.22],d:2600,fin:1},{t:'stand',d:3400,...greet},{t:'flip',dir:-1},{t:'walk',to:()=>[-34,80,.22],d:2600,fout:1},{t:'wait',d:1500},{t:'set',fn:a=>{a.dir=1;a.x=-34;a.wo=0}}];
  c.steps=[{t:'walk',to:()=>[72,80,.22],d:2600,fin:1},{t:'stand',d:3400},{t:'flip',dir:1},{t:'walk',to:()=>[136,80,.22],d:2600,fout:1},{t:'wait',d:1500},{t:'set',fn:a=>{a.dir=-1;a.x=136;a.wo=0}}];
  Object.assign(d,{x:RM?30:-34,y:80,s:.22,dir:1,wo:RM?1:0,happy:RM});Object.assign(c,{x:RM?72:136,y:80,s:.22,dir:-1,wo:RM?1:0,happy:RM});
  const paw=el.querySelector('.lgp');
  addStage(el,[d,c],()=>{paw.style.opacity=Math.max(0,Math.min(1,(4-d.x)/30)).toFixed(2)});
  if(RM)paw.style.opacity=0;
 }
}
const initPets=()=>{heroPets();logoPets()};

/* Add to cart: the pet carries the product up to the cart, then a small card slides in */
function burstAt(r){
 const box=document.createElement('div');box.className='fxl';box.setAttribute('aria-hidden','true');document.body.appendChild(box);
 const x=r.left+r.width/2,y=r.top+r.height/2;
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2,d=30+Math.random()*22,e=document.createElement('i');e.className='fxb c'+(i%3);e.innerHTML=i%2?HEART:PAWSVG;
  e.style.cssText=`left:${x}px;top:${y}px;--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--s:${.6+Math.random()*.5};--r:${Math.random()*60-30}deg`;box.appendChild(e)}
 setTimeout(()=>box.remove(),900);
}
function flyToCart(btn,p,kind){
 const cbEl=$('#cb'),cb=cbEl.getBoundingClientRect(),r=btn.getBoundingClientRect();
 if(RM||!cb.width||!r.width)return Promise.resolve();
 const el=document.createElement('div');el.className='flyer';el.setAttribute('aria-hidden','true');
 el.innerHTML=`<i class="wing l"></i><i class="wing r"></i><svg class="pz p${kind}" viewBox="0 0 220 240">${sfx(kind==='cat'?CATR:DOGR,'Y')}</svg><span class="fprod" style="background:${tint(p)}">${pic(p)}</span>`;
 document.body.appendChild(el);
 const W=96,H=104,sx=r.left+r.width/2-W/2,sy=r.top+r.height/2-H/2,ex=cb.left+cb.width/2-W/2,ey=cb.top+cb.height/2-H/2,mx=(sx+ex)/2,my=Math.max(10,Math.min(sy,ey)-150);
 const a=el.animate([
  {transform:`translate(${sx}px,${sy}px) scale(.3)`,opacity:0},
  {transform:`translate(${sx}px,${sy-50}px) scale(1) rotate(-6deg)`,opacity:1,offset:.2},
  {transform:`translate(${sx}px,${sy-36}px) scale(1.05,.95)`,offset:.28},
  {transform:`translate(${mx}px,${my}px) scale(1) rotate(10deg)`,offset:.62},
  {transform:`translate(${ex}px,${ey}px) scale(.22) rotate(-18deg)`,opacity:.5}],{duration:1250,easing:'cubic-bezier(.4,.05,.35,1)'});
 return a.finished.then(()=>{el.remove();burstAt(cb);cbEl.classList.remove('bump');void cbEl.offsetWidth;cbEl.classList.add('bump')}).catch(()=>el.remove());
}
let popT;
function addPop(p,size,q,kind){
 let el=$('#addpop');
 if(!el){el=document.createElement('aside');el.id='addpop';el.className='addpop';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el);
  el.addEventListener('mouseenter',()=>{clearTimeout(popT);el.classList.add('hold')});el.addEventListener('mouseleave',()=>{el.classList.remove('hold');popT=setTimeout(hidePop,2500)})}
 const items=cartItems(),sub=cartSub(),need=SHIP.freeCA-sub,n=items.reduce((s,i)=>s+i.q,0);
 el.innerHTML=`<div class="aph"><span class="apet"><svg class="pz p${kind}" viewBox="${kind==='cat'?'60 34 100 106':'48 42 124 112'}">${sfx(kind==='cat'?CATR:DOGR,'P')}</svg><i class="h1">${HEART}</i><i class="h2">${HEART}</i></span>
 <div><b>${ic('check')} Added to your cart!</b><span>Your ${kind} is going to love this</span></div><button class="ib" data-a="apx" aria-label="Close">${ic('x')}</button></div>
 <div class="apr"><span class="im" style="background:${tint(p)}">${pic(p)}</span><span><b>${esc(p.n)}</b><span class="mut small">${size?esc(size)+' · ':''}Qty ${q}</span></span><b>${money(priceOf(p,size)*q)}</b></div>
 <div class="apfs"><span>${need>0?`Add <b>${money(need)}</b> for <b>free shipping</b>`:`${ic('truck')} <b>Free shipping unlocked!</b>`}</span><div class="prog"><i style="width:${Math.min(100,sub/SHIP.freeCA*100)}%"></i></div></div>
 <div class="apb"><button class="btn o sm" data-a="apview">${ic('cart')} View cart (${n})</button><a class="btn p sm" href="/checkout">Checkout · ${money(sub)}</a></div><div class="aptime"><i></i></div>`;
 el.classList.remove('on','hold');void el.offsetWidth;el.classList.add('on');
 clearTimeout(popT);popT=setTimeout(hidePop,5000);
}
const hidePop=()=>{const el=$('#addpop');if(el)el.classList.remove('on')};
function celebrate(btn,p,size,q){
 if(!p)return;size=size??(p.sz?p.sz[0][0]:null);const kind=petKind(p);
 if(btn&&btn.isConnected)flyToCart(btn,p,kind).then(()=>addPop(p,size,q,kind));else addPop(p,size,q,kind);
}

const app=$('#app');
let products=[],SHIP={freeCA:79,freeUS:149,methods:[]},STORE={},PAY={},INV={lowDefault:10,showLowBadge:true},CHAT={},SEO={};
let cart=load('tt_cart',[]),wish=load('tt_wish',[]),recent=load('tt_recent',[]);
const st={tab:'best',f:{sort:'pop',max:300,stock:false,pet:''},q:'',pdp:{id:0,size:null,q:1,img:0,tab:'d'},co:{country:'CA',prov:'ON',ship:null,pay:null,code:'',pct:0,busy:false,err:'',apt:false,sum:false},order:null,track:null,added:null};

const prodById=id=>products.find(p=>p.id===id);
const prodBySlug=s=>products.find(p=>p.slug===s);
const purl=p=>'/p/'+encodeURIComponent(p.slug||p.id);
const fromP=p=>p.sz?p.sz[0][1]:p.p;
const priceOf=(p,s)=>p.sz?((p.sz.find(x=>x[0]===s)||p.sz[0])[1]):p.p;
const persist=()=>{save('tt_cart',cart);save('tt_wish',wish)};
const cartItems=()=>cart.map(c=>{const p=prodById(c.id);return p?{...c,n:p.n,p:priceOf(p,c.size),pr:p}:null}).filter(Boolean);
const cartSub=()=>cartItems().reduce((s,i)=>s+i.p*i.q,0);
const lowOf=p=>p.low??INV.lowDefault;
const catIcon=k=>(CATLIST.find(c=>c.k===k)||{}).icon||k;
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const track=(type,extra={})=>{try{const b=JSON.stringify({type,path:location.pathname,ref:document.referrer,...extra});navigator.sendBeacon?navigator.sendBeacon('/api/t',new Blob([b],{type:'application/json'})):fetch('/api/t',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:true})}catch(e){}};

/* the same maths the server uses, for the live summary (the server's total is what gets charged) */
function calc(items,country,prov,ship,pct){
 const sub=r2(items.reduce((s,i)=>s+i.p*i.q,0)),disc=r2(sub*pct/100),net=r2(sub-disc),lines=[];
 const t=country==='CA'&&TAX[prov];
 if(t){if(t[3])lines.push([`HST ${t[1]}%`,r2((net+ship)*t[1]/100)]);else{lines.push([`GST ${t[1]}%`,r2((net+ship)*t[1]/100)]);if(t[2])lines.push([`${prov==='QC'?'QST':'PST'} ${t[2]}%`,r2(net*t[2]/100)])}}
 const tax=r2(lines.reduce((s,l)=>s+l[1],0));
 return{sub,disc,ship,lines,tax,total:r2(net+ship+tax)};
}
const shipOpts=(country,sub)=>SHIP.methods.filter(m=>m.country===country).map(m=>{const th=country==='CA'?SHIP.freeCA:SHIP.freeUS;return{...m,cost:m.free&&th>0&&sub>=th?0:m.price}});

/* components */
const tagEl=p=>p.tag?`<span class="tag ${esc(p.tag.split(' ')[0])}">${esc(p.tag)}</span>`:'';
function stockNote(p){
 if(p.stock<=0)return '<span class="low out">Out of stock</span>';
 if(INV.showLowBadge&&p.stock<=lowOf(p))return `<span class="low">${ic('bolt')} Only ${p.stock} left</span>`;
 return '';
}
function card(p){
 const on=wish.includes(p.id),off=p.was&&!p.sz?Math.round((1-p.p/p.was)*100):0,alt=p.imgs&&p.imgs[0];
 return `<article class="card${alt?' has2':''}"><a href="${purl(p)}" class="im" style="background:${tint(p)}" aria-label="${esc(p.n)}">${pic(p)}${alt?`<img class="im2" src="${esc(alt)}" alt="" loading="lazy">`:''}</a>${tagEl(p)}${off>0?`<span class="offb">−${off}%</span>`:''}
 <button class="heart${on?' on':''}" data-a="wish" data-id="${p.id}" aria-label="Save to wishlist" aria-pressed="${on}">${ic('heart')}</button>
 <div class="bd"><span class="ct">${esc(PETS[p.pet])} · ${esc(CATS[p.cat]||'')}</span><h3><a href="${purl(p)}">${esc(p.n)}</a></h3>
 <div class="price">${p.sz?'<span class="from">From</span>':''}<b>${money(fromP(p))}</b>${off>0?`<s>${money(p.was)}</s>`:''}</div>
 <span class="fship">${ic('truck')}<span>${SHIP.freeCA>0&&fromP(p)<SHIP.freeCA?`Free shipping over $${SHIP.freeCA}`:'Free shipping'}</span></span>
 ${stockNote(p)}
 <div class="cbtns"><button class="btn s" data-a="add" data-id="${p.id}" ${p.stock<=0?'disabled':''}>${ic('cart')}<span>Add to cart</span></button><button class="btn p" data-a="buy" data-id="${p.id}" ${p.stock<=0?'disabled':''}>${ic('bolt')}<span>Buy now</span></button></div></div></article>`;
}
const mini=p=>`<a class="mini" href="${purl(p)}"><span class="im" style="background:${tint(p)}">${pic(p)}</span><span><b>${esc(p.n)}</b><span class="pr">${p.sz?'From ':''}${money(fromP(p))}</span> ${p.was&&!p.sz?`<s class="mut small">${money(p.was)}</s>`:''}</span></a>`;
const empty=(t,m,href='/shop',b='Browse all products')=>`<div class="empty"><span class="eic">${ic('paw')}</span><h3>${t}</h3><p class="mut">${m}</p><a class="btn s" href="${href}">${b}</a></div>`;

/* home */
function home(){
 const L=products,cnt=k=>L.filter(p=>p.cat===k).length,half=Math.ceil(L.length/2);
 const r1=L.slice(0,half),r2_=L.slice(half);
 let sel=st.tab==='best'?L.filter(p=>p.tag==='Best seller'):st.tab==='new'?L.filter(p=>p.tag==='New'):L.filter(p=>p.was);
 if(!sel.length)sel=L;
 const cats=CATLIST.filter(c=>cnt(c.k));
 const slides=[
  ['a','Dogs &amp; cats · Canada-wide','Everything for the pets who run your home','Food, treats, toys, beds and walking gear, delivered with tracking.','/shop','Shop all products','y',heroA],
  ['b','Fast, tracked delivery',`Free shipping on orders over $${SHIP.freeCA}`,'Canada Post and Purolator across Canada. Now shipping to the US too.','/help#shipping','See shipping options','y',heroB],
  ['c','Winter comfort','Cozy beds and warm jackets for cold nights','Memory foam, donut and calming beds, plus waterproof winter jackets.','/c/beds','Shop beds','s',heroC]];
 return `<div class="topb"><div class="w"><section class="hero">
 <nav class="side" aria-label="Shop by category"><h3>${ic('grid')} Shop by category</h3><div class="sl">${cats.map(c=>`<a href="/c/${esc(c.k)}"><span class="ich">${ic(c.icon)}</span><span class="cn">${esc(c.name)}</span><span class="cc">${cnt(c.k)}</span>${ic('r','ico chev')}</a>`).join('')}</div><a class="all" href="/shop">View all products ${ic('arw')}</a></nav>
 <div class="slider" id="sl"><div class="slides" id="sls">${slides.map(([c,k,h,p,href,b,bc,svg],i)=>`<div class="slide ${c}${i?'':' cur'}"><div class="sx"><span class="k">${k}</span><h2 class="sh1">${h}</h2><p>${p}</p><a class="btn ${bc}" href="${href}">${b} ${ic('arw')}</a></div><div class="sa">${svg}</div></div>`).join('')}</div>
 <button class="sbtn l" data-a="sp" aria-label="Previous slide">${ic('l')}</button><button class="sbtn r" data-a="sn" aria-label="Next slide">${ic('r')}</button><div class="dots" id="dots">${slides.map((_,i)=>`<button data-a="sd" data-i="${i}" aria-label="Slide ${i+1}"${i?'':' class="on"'}><i></i></button>`).join('')}</div></div>
 <div class="pbn"><a class="d" href="/shop/dogs"><span class="bk">For dogs</span><h3>Shop for dogs</h3><p>${L.filter(p=>p.pet!=='cat').length} products: food, chews, beds, leashes</p><span class="go">Shop dogs ${ic('arw')}</span><svg class="pz pdog stage" id="hdog" viewBox="0 0 220 240" aria-hidden="true"><g class="st">${DOGR}</g><g class="wk">${sfx(WDOG,nid())}</g></svg><i class="bbl b1"></i><i class="bbl b2"></i></a>
 <a class="c" href="/shop/cats"><span class="bk">For cats</span><h3>Shop for cats</h3><p>${L.filter(p=>p.pet!=='dog').length} products: food, toys, trees, litter</p><span class="go">Shop cats ${ic('arw')}</span><svg class="pz pcat stage" id="hcat" viewBox="0 0 220 240" aria-hidden="true"><g class="st">${CATR}</g><g class="wk">${sfx(WCAT,nid())}</g></svg><i class="bbl b1"></i><i class="bbl b2"></i></a></div>
 </section></div>
 ${L.length?`<section class="trend"><div class="w sh"><div><span class="eyebrow">${ic('bolt')} Hot right now</span><h2>Trending this week</h2></div><a class="more" href="/shop">View all products ${ic('arw')}</a></div>
 <div class="mq" aria-label="Trending products, row one"><div class="trk">${[...r1,...r1].map(mini).join('')}</div></div>
 ${r2_.length?`<div class="mq rev" aria-label="Trending products, row two"><div class="trk">${[...r2_,...r2_].map(mini).join('')}</div></div>`:''}</section>`:''}</div>
 <section class="band w"><div class="sh"><div><span class="eyebrow">${ic('star')} Hand-picked</span><h2>Featured products</h2></div><div class="tabs" role="tablist">${[['best','Best sellers'],['new','New arrivals'],['deal','Deals']].map(([k,v])=>`<button role="tab" aria-selected="${st.tab===k}" class="${st.tab===k?'on':''}" data-a="htab" data-k="${k}">${v}</button>`).join('')}</div></div>
 <div class="grid">${sel.slice(0,10).map(card).join('')}</div><div class="center"><a class="btn o" href="/shop">View all ${L.length} products ${ic('arw')}</a></div></section>
 <section class="band w catband"><div class="sh"><div><span class="eyebrow">${ic('layers')} Browse</span><h2>Shop by category</h2></div></div><div class="ctiles">${cats.map((c,i)=>`<a href="/c/${esc(c.k)}" class="ct${i%4}"><span class="ich">${ic(c.icon)}</span><b>${esc(c.name)}</b><span>${cnt(c.k)} product${cnt(c.k)===1?'':'s'}</span></a>`).join('')}</div></section>
 <section class="promo band"><div class="w"><div><span class="eyebrow light">${ic('globe')} Canada &amp; USA</span><h2>Shipping to the US, now live</h2><p>Order from anywhere in the United States with Canada Post Tracked Packet or UPS. Free US shipping on orders over $${SHIP.freeUS}.</p><a class="btn y" href="/help#shipping">How shipping works ${ic('arw')}</a></div>${heroB}</div></section>
 <section class="band w"><div class="center hd2"><span class="eyebrow">${ic('shield')} Why Tail Trail</span><h2>Why shop with Tail Trail</h2><p class="mut">Made for Canadian pet parents, from first click to doorstep.</p></div><div class="why">
 <div><span class="wic">${ic('leaf')}</span><h3>A Canadian brand</h3><p>Tail Trail® is a registered trademark in Canada (${esc(STORE.trademark||'TMA 1,376,011')}). Prices in Canadian dollars, taxes worked out for your province.</p></div>
 <div><span class="wic">${ic('truck')}</span><h3>Tracked on every order</h3><p>Every parcel ships with a tracking number. Follow it from our warehouse to your door on the tracking page.</p></div>
 <div><span class="wic">${ic('shield')}</span><h3>Pay the way you like</h3><p>${payWords()}. Your card details go straight to Stripe or PayPal.</p></div></div></section>
 ${recentRow()}
 <section class="w"><div class="news"><div><span class="eyebrow light">${ic('mail')} Members save</span><h2>Get 10% off your first order</h2><p>Join the Tail Trail list for new arrivals and member-only deals.</p></div><form data-f="news"><input type="email" id="nem" required placeholder="Your email address" aria-label="Email address"><button class="btn y">Subscribe ${ic('arw')}</button></form></div></section>`;
}
const payWords=()=>{const m=[PAY.card&&'Cards, Apple Pay and Google Pay',PAY.paypal&&'PayPal',PAY.etransfer&&'Interac e-Transfer',PAY.cod&&'cash on delivery'].filter(Boolean);return m.length?m.join(', ').replace(/, ([^,]*)$/,' or $1'):'Cards, PayPal or Interac e-Transfer'};
function recentRow(exclude){
 const L=recent.filter(id=>id!==exclude).map(prodById).filter(Boolean).slice(0,6);
 return L.length?`<section class="band w"><div class="sh"><div><span class="eyebrow">${ic('clock')} For you</span><h2>Recently viewed</h2></div></div><div class="grid">${L.slice(0,4).map(card).join('')}</div></section>`:'';
}

/* shop */
function shop(path){
 let L=products,title='All products',crumb='All products',sub='Food, treats, toys, beds and gear for dogs and cats';
 const f=st.f;
 if(path==='/shop/dogs'){L=L.filter(p=>p.pet!=='cat');title=crumb='Dog supplies';sub='Everything your dog needs, shipped across Canada'}
 else if(path==='/shop/cats'){L=L.filter(p=>p.pet!=='dog');title=crumb='Cat supplies';sub='Everything your cat needs, shipped across Canada'}
 else if(path.startsWith('/c/')){const k=decodeURIComponent(path.slice(3)),c=CATLIST.find(x=>x.k===k);L=L.filter(p=>p.cat===k);title=crumb=CATS[k]||'Products';sub=c&&c.blurb||''}
 else if(path==='/deals'){L=L.filter(p=>p.was);title=crumb='Deals';sub='Limited-time prices on favourites'}
 else if(path==='/wishlist'){L=L.filter(p=>wish.includes(p.id));title=crumb='Your wishlist';sub='Products you saved for later'}
 else if(path==='/search'){const q=st.q.toLowerCase().split(/\s+/).filter(Boolean);L=L.filter(p=>{const t=(p.n+' '+CATS[p.cat]+' '+PETS[p.pet]+' '+(p.d||'')+' '+(p.f||[]).join(' ')).toLowerCase();return q.every(w=>t.includes(w.replace(/s$/,'')))});title=`Results for “${esc(st.q)}”`;crumb='Search';sub=''}
 if(f.pet)L=L.filter(p=>p.pet===f.pet||p.pet==='both');
 L=L.filter(p=>fromP(p)<=f.max&&(!f.stock||p.stock>0));
 if(f.sort==='lo')L=[...L].sort((a,b)=>fromP(a)-fromP(b));else if(f.sort==='hi')L=[...L].sort((a,b)=>fromP(b)-fromP(a));else if(f.sort==='az')L=[...L].sort((a,b)=>a.n.localeCompare(b.n));else if(f.sort==='new')L=[...L].sort((a,b)=>b.id-a.id);
 const lk=(href,t,icn)=>`<a href="${href}" class="${path===href?'on':''}">${icn?`<span class="ich">${ic(icn)}</span>`:''}${t}</a>`;
 const isCat=path.startsWith('/c/'),k=isCat?decodeURIComponent(path.slice(3)):'';
 return `<div class="w"><div class="crumb"><a href="/">Home</a>${ic('r')}<span>${crumb}</span></div>
 <div class="phead${isCat?' withic':''}">${isCat?`<span class="ich big">${ic(catIcon(k))}</span>`:''}<div><h1>${title}</h1>${sub?`<p class="mut">${esc(sub)}</p>`:''}</div></div>
 <div class="shop"><aside class="filt"><div><h4>Pet</h4><div class="cl">${lk('/shop','All pets','paw')}${lk('/shop/dogs','Dogs','dog')}${lk('/shop/cats','Cats','cat')}</div></div>
 <div><h4>Category</h4><div class="cl">${CATLIST.filter(c=>products.some(p=>p.cat===c.k)).map(c=>lk('/c/'+c.k,esc(c.name),c.icon)).join('')}${lk('/deals','Deals','bolt')}</div></div>
 <div class="pf"><h4>Price up to <span id="mx">${money(f.max)}</span></h4><input type="range" id="fmax" min="10" max="300" step="5" value="${f.max}" data-c="fmax" aria-label="Maximum price"><label class="chk"><input type="checkbox" id="fstock" data-c="fstock" ${f.stock?'checked':''}> In stock only</label></div></aside>
 <section><div class="bar"><span class="mut"><b>${L.length}</b> product${L.length===1?'':'s'}</span>
 <select id="fsort" data-c="fsort" aria-label="Sort products">${[['pop','Most popular'],['new','Newest'],['lo','Price: low to high'],['hi','Price: high to low'],['az','Name: A to Z']].map(([k,v])=>`<option value="${k}" ${f.sort===k?'selected':''}>${v}</option>`).join('')}</select></div>
 ${L.length?`<div class="grid">${L.map(card).join('')}</div>`:empty('Nothing here yet',path==='/wishlist'?'Tap the heart on any product to save it for later.':'Try another category or raise the price filter.')}</section></div></div>`;
}

/* product page */
function pdp(slug){
 const p=prodBySlug(slug)||prodById(+slug);
 if(!p)return `<div class="w band">${empty('This product isn’t available','It may have sold out or moved. Have a look at everything else we stock.')}</div>`;
 const s=st.pdp;if(s.id!==p.id){Object.assign(s,{id:p.id,size:p.sz?p.sz[0][0]:null,q:1,img:0,tab:'d'});recent=[p.id,...recent.filter(x=>x!==p.id)].slice(0,12);save('tt_recent',recent);track('product',{pid:p.id})}
 const pr=priceOf(p,s.size);
 const photos=[p.img,...(p.imgs||[])].filter(Boolean);
 const views=photos.length?photos.map(u=>({u})):[{bg:tint(p),z:1},{bg:'var(--soft)',z:1.3},{bg:TINT[(p.id+1)%3],z:.82}];
 const v=views[s.img]||views[0];
 const rel=products.filter(x=>x.id!==p.id&&(x.cat===p.cat||x.pet===p.pet)).slice(0,4);
 const off=p.was&&!p.sz?p.was-p.p:0;
 const cat=CATLIST.find(c=>c.k===p.cat);
 const kind=p.pet==='cat'?'cat':'dog';
 const tabs=[['d','Description'],...(p.f&&p.f.length?[['f','Key features']]:[]),['s','Details'],['h','Shipping & returns']];
 if(!tabs.find(t=>t[0]===s.tab))s.tab='d';
 return `<div class="w pdpw"><div class="crumb"><a href="/">Home</a>${ic('r')}<a href="${p.pet==='cat'?'/shop/cats':'/shop/dogs'}">${esc(PETS[p.pet])}</a>${ic('r')}<a href="/c/${esc(p.cat)}">${esc(CATS[p.cat]||p.cat)}</a>${ic('r')}<span>${esc(p.n)}</span></div>
 <div class="pdp2"><div class="gal">${views.length>1?`<div class="thumbs">${views.map((x,i)=>`<button data-a="img" data-i="${i}" class="${s.img===i?'on':''}" style="background:${x.u?'#fff':x.bg}" aria-label="View ${i+1}">${x.u?`<img src="${esc(x.u)}" alt="">`:art(p.art,p.c)}</button>`).join('')}</div>`:''}
 <div class="main" id="gmain" style="background:${v.u?'#fff':v.bg}">${v.u?`<img src="${esc(v.u)}" alt="${esc(p.alt||p.n)}" id="gimg">`:`<div class="zoom" style="transform:scale(${v.z})">${art(p.art,p.c)}</div>`}${tagEl(p)}<span class="zhint">${ic('zoom')} Hover to zoom</span><span class="peek">${petHead(kind)}</span></div></div>
 <div class="info"><div class="meta"><a href="/c/${esc(p.cat)}" class="chip">${ic(catIcon(p.cat))}${esc(CATS[p.cat]||p.cat)}</a><span class="chip ghost">${esc(PETS[p.pet])}</span><span class="mut small">SKU ${esc(p.sku||'TT-'+p.id)}</span></div>
 <h1>${esc(p.n)}</h1><span class="brand">by <b>${esc(p.brand||'Tail Trail')}</b></span>
 <div class="pbox"><div class="price"><b>${money(pr)}</b>${off?`<s>${money(p.was)}</s><span class="save">Save ${money(off)}</span>`:''}<span class="mut small">CAD</span></div>
 <div class="avail">${p.stock>0?`<span class="instock">${ic('check')} In stock</span>${p.stock<=lowOf(p)?` <span class="low">· only ${p.stock} left</span>`:''} <span class="mut small">· Ships within 1 business day</span>`:'<span class="low out">Out of stock</span>'}</div></div>
 <p class="lead">${esc(p.d)}</p>
 ${p.sz?`<div><span class="lbl">Size: <b>${esc(s.size)}</b></span><div class="opts">${p.sz.map(x=>`<button data-a="size" data-s="${esc(x[0])}" class="${x[0]===s.size?'on':''}"><b>${esc(x[0])}</b><span>${money(x[1])}</span></button>`).join('')}</div></div>`:''}
 <div class="buy"><div class="qty"><button data-a="pq" data-d="-1" aria-label="Decrease quantity">−</button><span id="pqv">${s.q}</span><button data-a="pq" data-d="1" aria-label="Increase quantity">+</button></div>
 <button class="btn s big" data-a="padd" ${p.stock<=0?'disabled':''}>${ic('cart')} Add to cart</button><button class="btn p big" data-a="pbuy" ${p.stock<=0?'disabled':''}>${ic('bolt')} Buy now</button>
 <button class="ib heart${wish.includes(p.id)?' on':''} hb" data-a="wish" data-id="${p.id}" aria-label="Save to wishlist">${ic('heart')}</button></div>
 <div class="perks"><div>${ic('truck')}<span><b>Free shipping</b> over $${SHIP.freeCA}</span></div><div>${ic('ret')}<span><b>30-day</b> returns</span></div><div>${ic('shield')}<span><b>Secure</b> checkout</span></div></div>
 <form class="est" data-f="est"><span class="lbl">${ic('pin')} Delivery estimate</span><div><input id="pc" placeholder="Postal or ZIP code" aria-label="Postal or ZIP code"><button class="btn o sm">Check</button></div><div id="estr" class="small"></div></form>
 </div>
 <div class="ptabs"><div class="ptl" role="tablist">${tabs.map(([k,t])=>`<button role="tab" data-a="ptab" data-k="${k}" class="${s.tab===k?'on':''}" aria-selected="${s.tab===k}">${t}</button>`).join('')}</div><div class="ptp" id="ptp" role="tabpanel">${ptab(p,s.tab)}</div></div>
 </div>
 ${rel.length?`<section class="band" style="padding-inline:0"><div class="sh"><div><span class="eyebrow">${ic('paw')} Pairs well</span><h2>You may also like</h2></div>${cat?`<a class="more" href="/c/${esc(cat.k)}">More ${esc(cat.name)} ${ic('arw')}</a>`:''}</div><div class="grid">${rel.map(card).join('')}</div></section>`:''}</div>
 ${recentRow(p.id)}`;
}
function ptab(p,k){
 if(k==='f')return `<ul class="ticks">${(p.f||[]).map(x=>`<li>${ic('check')}${esc(x)}</li>`).join('')}</ul>`;
 if(k==='s')return `<table class="spec"><tr><td>SKU</td><td>${esc(p.sku||'')}</td></tr><tr><td>Brand</td><td>${esc(p.brand||'Tail Trail')}</td></tr><tr><td>For</td><td>${esc(PETS[p.pet])}</td></tr><tr><td>Category</td><td>${esc(CATS[p.cat]||p.cat)}</td></tr>${p.sz?`<tr><td>Sizes</td><td>${p.sz.map(x=>esc(x[0])).join(', ')}</td></tr>`:''}${p.w?`<tr><td>Weight</td><td>${p.w>=1000?(p.w/1000)+' kg':p.w+' g'}</td></tr>`:''}</table>`;
 if(k==='h')return `<p><b>Canada:</b> free Canada Post Expedited on orders over $${SHIP.freeCA}. Faster options at checkout.</p><p><b>United States:</b> free on orders over $${SHIP.freeUS}. Import duties may apply.</p><p><b>Returns:</b> unopened items can be returned within 30 days of delivery.</p>`;
 return `<p>${esc(p.d)}</p>`;
}
function mobileBar(){
 const b=$('#mbar'),m=location.pathname.match(/^\/p\/(.+)/),p=m&&(prodBySlug(decodeURIComponent(m[1]))||prodById(+m[1]));
 if(!p||p.stock<=0){b.hidden=true;document.body.classList.remove('hasbar');return}
 b.hidden=false;document.body.classList.add('hasbar');
 b.innerHTML=`<div><b>${money(priceOf(p,st.pdp.size))}</b><span class="mut small">${esc(st.pdp.size||'')}</span></div><button class="btn s" data-a="padd">${ic('cart')} Add</button><button class="btn p" data-a="pbuy">Buy now</button>`;
}

/* checkout: one short page */
function provField(){
 const c=st.co.country;
 if(c==='CA')return `<label for="prov">Province</label><select id="prov" data-c="prov" required autocomplete="address-level1">${Object.entries(TAX).map(([k,v])=>`<option value="${k}" ${st.co.prov===k?'selected':''}>${v[0]}</option>`).join('')}</select>`;
 return `<label for="prov">State</label><select id="prov" data-c="prov" required autocomplete="address-level1">${US.map(k=>`<option ${st.co.prov===k?'selected':''}>${k}</option>`).join('')}</select>`;
}
function shipList(){
 const opts=shipOpts(st.co.country,cartSub());
 if(!opts.find(o=>o.id===st.co.ship))st.co.ship=opts[0]?.id||null;
 return opts.map(o=>`<label class="opt"><input type="radio" name="ship" value="${esc(o.id)}" data-c="ship" ${o.id===st.co.ship?'checked':''}><span class="grow"><b>${esc(o.name)}</b><span class="mut small">${esc(o.eta)}</span></span><b>${o.cost?money(o.cost):'<span class="free">Free</span>'}</b></label>`).join('')||'<p class="mut">No shipping method is set up for this country yet.</p>';
}
const codFee=()=>st.co.pay==='cod'?(+PAY.codFee||0):0;
const coTotals=()=>{const o=shipOpts(st.co.country,cartSub()).find(x=>x.id===st.co.ship);return calc(cartItems(),st.co.country,st.co.prov,(o?o.cost:0)+codFee(),st.co.pct)};
function summary(){
 const items=cartItems(),t=coTotals();
 return `<button type="button" class="sumt" data-a="sumt" aria-expanded="${st.co.sum}">${ic('cart')}<span>${st.co.sum?'Hide':'Show'} order summary</span><b>${money(t.total)}</b></button>
 <div class="sumb${st.co.sum?' on':''}"><h3>Order summary</h3>${items.map(i=>`<div class="ci"><span class="im" style="background:${tint(i.pr)}">${pic(i.pr)}<em>${i.q}</em></span><span><b>${esc(i.n)}</b>${i.size?`<span class="mut small">${esc(i.size)}</span>`:''}</span><b>${money(i.p*i.q)}</b></div>`).join('')}
 <form class="promof" data-f="promo"><input id="code" placeholder="Discount code" aria-label="Discount code" value="${esc(st.co.code)}"><button class="btn o sm">Apply</button></form>
 <div class="row"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.disc?`<div class="row disc"><span>Discount (${esc(st.co.code)})</span><span>−${money(t.disc)}</span></div>`:''}
 <div class="row"><span>Shipping${codFee()?' + COD fee':''}</span><span>${t.ship?money(t.ship):'Free'}</span></div>${t.lines.map(l=>`<div class="row"><span>${l[0]}</span><span>${money(l[1])}</span></div>`).join('')}
 ${st.co.country==='US'?'<div class="row mut small"><span>Import duties may apply on delivery</span></div>':''}
 <div class="row tot"><span>Total</span><span>${money(t.total)} <span class="mut small">CAD</span></span></div>
 <div class="secure">${ic('shield')} Card payments are handled by Stripe and PayPal. Tail Trail never sees your card number.</div></div>`;
}
const payMethods=()=>[['card','Card, Apple Pay or Google Pay','Secure Stripe checkout','card'],['paypal','PayPal','Pay with PayPal or Pay Later',''],['etransfer','Interac e-Transfer','Send from your bank after ordering',''],['cod','Cash on delivery',`Pay when it arrives${+PAY.codFee?` · ${money(PAY.codFee)} fee`:''}`,'truck']].filter(m=>PAY[m[0]]&&!(m[0]==='cod'&&st.co.country==='US'&&!PAY.codUS));
function checkout(){
 if(!cart.length)return `<div class="w band">${empty('Your cart is empty','Add a few things your pet will love, then come back to check out.','/shop','Start shopping')}</div>`;
 const c=st.co,pm=payMethods();if(!pm.find(m=>m[0]===c.pay))c.pay=pm[0]?.[0]||null;
 const v=load('tt_contact',{});if(v.ad2)c.apt=true;
 const btn=c.pay==='paypal'?'Continue to PayPal':c.pay==='card'?'Pay securely':'Place order';
 return `<div class="w"><div class="cohead"><a href="/" class="logo">${logoAnim()}<b>Tail Trail</b></a><div class="copets" aria-hidden="true">${petHead('dog','nod')}<span><b>Almost there!</b><span>Your pets are excited</span></span>${petHead('cat','nod2')}</div><span class="secure-pill">${ic('shield')} Secure checkout</span></div>
 <div class="co"><form data-f="order" id="cof" novalidate>
 ${c.err?`<div class="alert" role="alert">${esc(c.err)}</div>`:''}
 <section><h3>Contact</h3><div class="f2"><div class="fld"><label for="em">Email</label><input id="em" type="email" required autocomplete="email" placeholder="you@example.com" value="${esc(v.em)}"></div><div class="fld"><label for="ph">Phone <span class="mut">(for delivery)</span></label><input id="ph" type="tel" autocomplete="tel" value="${esc(v.ph)}"></div></div></section>
 <section><h3>Delivery</h3>
 <div class="f2"><div class="fld"><label for="fn">First name</label><input id="fn" required autocomplete="given-name" value="${esc(v.fn)}"></div><div class="fld"><label for="ln">Last name</label><input id="ln" required autocomplete="family-name" value="${esc(v.ln)}"></div></div>
 <div class="fld"><label for="ad">Address</label><input id="ad" required autocomplete="address-line1" placeholder="Street and number" value="${esc(v.ad)}"></div>
 ${c.apt?`<div class="fld"><label for="ad2">Apartment, suite</label><input id="ad2" autocomplete="address-line2" value="${esc(v.ad2)}"></div>`:'<button type="button" class="lnk add" data-a="apt">+ Add apartment or suite</button>'}
 <div class="f4"><div class="fld"><label for="city">City</label><input id="city" required autocomplete="address-level2" value="${esc(v.city)}"></div><div class="fld" id="provw">${provField()}</div><div class="fld"><label for="pz" id="pzl">${c.country==='CA'?'Postal code':'ZIP'}</label><input id="pz" required autocomplete="postal-code" value="${esc(v.pz)}" ${c.country==='CA'?'pattern="[A-Za-z]\\d[A-Za-z] ?\\d[A-Za-z]\\d" placeholder="A1A 1A1"':'pattern="\\d{5}(-\\d{4})?" placeholder="12345"'}></div><div class="fld"><label for="ctry">Country</label><select id="ctry" data-c="country" autocomplete="country"><option value="CA" ${c.country==='CA'?'selected':''}>Canada</option><option value="US" ${c.country==='US'?'selected':''}>USA</option></select></div></div>
 <h4>Shipping</h4><div id="shipw">${shipList()}</div></section></form>
 <div class="col2"><aside class="sum" id="sum">${summary()}</aside>
 <section class="paysec"><h3>Payment</h3>
 ${pm.length?`<div class="pays2">${pm.map(m=>`<label class="opt"><input type="radio" form="cof" name="pay" value="${m[0]}" data-c="pay" ${c.pay===m[0]?'checked':''}><span class="grow"><b>${m[1]}</b><span class="mut small">${m[2]}</span></span>${m[3]?ic(m[3]):''}</label>`).join('')}</div>`:'<div class="alert">Online payments are being set up. Please check back soon or contact us to order.</div>'}
 ${c.pay==='etransfer'?`<div class="stripe">After you place the order we’ll show the e-Transfer details and email them to you.</div>`:''}
 ${c.pay==='cod'?`<div class="stripe">${esc(PAY.codNote||'Pay when your order arrives.')}</div>`:''}
 <label class="chk nl"><input type="checkbox" form="cof" id="nl"> Email me new arrivals and offers</label></section>
 <button class="btn p place" id="placebtn" form="cof" ${!pm.length||c.busy?'disabled':''}>${c.busy?`<span class="rtrack sm"><span class="runner">${petBody('dog')}</span></span> Processing…`:`${ic('shield')} ${btn} · <span id="pt">${money(coTotals().total)}</span>`}</button>
 <p class="mut small center">By placing an order you agree to Tail Trail’s terms and <a href="/help#returns">return policy</a>.</p></div></div></div>`;
}
function updCo(){const w=$('#shipw');if(!w)return;w.innerHTML=shipList();$('#sum').innerHTML=summary();const pt=$('#pt');if(pt)pt.textContent=money(coTotals().total)}
const formVals=()=>{const g=id=>(document.getElementById(id)?.value||'').trim();const o={em:g('em'),fn:g('fn'),ln:g('ln'),ad:g('ad'),ad2:g('ad2'),city:g('city'),pz:g('pz'),ph:g('ph')};return o};

/* order views */
const STEPS=['Paid','Packed','Shipped','Out for delivery','Delivered'];
function timeline(o){
 if(['Cancelled','Refunded'].includes(o.status))return `<div class="alert">This order was ${o.status.toLowerCase()}.</div>`;
 const k=STEPS.indexOf(o.status),d=new Date(o.created_at);
 const first=o.status==='Cash on delivery'?['Order confirmed','Pay when it arrives']:['Payment received',''];
 const txt=[first[1]||'We have your order','Packed and ready for pickup',`Handed to ${esc(o.shipping_method)}`,'On the truck for delivery today','Delivered. Enjoy, and give them a scratch from us'];
 const pre=k<0?`<div class="${o.status==='Cash on delivery'?'done':''}"><i>${o.status==='Cash on delivery'?ic('check'):''}</i><span><b>${esc(o.status==='Cash on delivery'?'Order confirmed':o.status)}</b><span class="mut small">Order placed ${d.toLocaleDateString('en-CA',{month:'short',day:'numeric'})}</span></span></div>`:'';
 return `<div class="tl">${pre}${STEPS.map((s,i)=>`<div class="${i<=k?'done':''}"><i>${i<=k?ic('check'):''}</i><span><b>${i===0?first[0]:s}</b><span class="mut small">${txt[i]}${i===0&&k>=0?' · '+d.toLocaleDateString('en-CA',{month:'short',day:'numeric'}):''}</span></span></div>`).slice(o.status==='Cash on delivery'?1:0).join('')}</div>
 ${o.tracking_number?`<p><b>${esc(o.shipping_method)}</b> tracking number <b>${esc(o.tracking_number)}</b>${o.tracking_url?` · <a href="${esc(o.tracking_url)}" target="_blank" rel="noopener">Track on carrier site</a>`:''}</p>`:'<p class="mut">A tracking number will appear here as soon as your parcel ships.</p>'}`;
}
const orderLines=o=>`<div class="olines">${o.items.map(i=>`<div class="row"><span>${i.qty} × ${esc(i.name)}${i.size?' · '+esc(i.size):''}</span><span>${money(i.unit_price*i.qty)}</span></div>`).join('')}
 <div class="row mut"><span>Shipping</span><span>${o.shipping?money(o.shipping):'Free'}</span></div>${o.discount>0?`<div class="row mut"><span>Discount</span><span>−${money(o.discount)}</span></div>`:''}${(o.tax_lines||[]).map(l=>`<div class="row mut"><span>${esc(l[0])}</span><span>${money(l[1])}</span></div>`).join('')}
 <div class="row tot"><span>Total</span><span>${money(o.total)} CAD</span></div></div>`;
function thanks(){
 const o=st.order;
 if(o===null)return `<div class="w band loading"><span class="spin"></span> Loading your order…</div>`;
 if(!o)return `<div class="w band">${empty('We couldn’t open that order','Use the link in your confirmation email, or look it up with your order number.','/track','Track an order')}</div>`;
 const paid=o.payment_status==='paid',et=o.status==='Awaiting e-Transfer',cod=!!o.cod&&!paid,pending=!paid&&!et&&!cod;
 return `<div class="w band narrow"><div class="box">${pending?'':`<div class="party" aria-hidden="true">${petBody('dog','jd')}${petBody('cat','jc')}<span class="fhearts">${HEARTS(7)}</span></div>`}<div class="okrow"><span class="ok${pending?' wait':''}">${ic(pending?'card':'check')}</span><div><span class="mut">Order ${esc(o.no)}</span><h1>${pending?'Payment not completed':`Thank you, ${esc(o.first_name)}!`}</h1></div></div>
 ${et&&o.etransfer?`<div class="etr"><b>Send your Interac e-Transfer</b><div class="row"><span>Amount</span><b>${money(o.total)} CAD</b></div><div class="row"><span>Send to</span><b>${esc(o.etransfer.email)}</b></div><div class="row"><span>Message</span><b>${esc(o.no)}</b></div><p class="small">${esc(o.etransfer.note)}</p></div>`:''}
 ${cod?`<div class="etr"><b>Cash on delivery</b><div class="row"><span>Amount to pay on delivery</span><b>${money(o.total)} CAD</b></div><p class="small">${esc(o.cod)}</p></div>`:''}
 ${pending?`<p>We didn’t receive the payment for this order. If you were charged, contact us at ${esc(STORE.supportEmail||STORE.email||'')} with your order number; otherwise you can place the order again.</p><a class="btn p" href="/checkout">Back to checkout</a>`:`<p>${et?`We’ve emailed these details to <b>${esc(o.email)}</b>. We’ll confirm and ship as soon as your e-Transfer arrives.`:`Your order is confirmed and a receipt is on its way to <b>${esc(o.email)}</b>.`} You can follow it any time on the tracking page.</p>${timeline(o)}`}
 ${orderLines(o)}
 <div class="btnrow"><a class="btn s" href="/track">Track an order</a><a class="btn o" href="/shop">Keep shopping</a></div></div></div>`;
}
function trackPage(){
 const o=st.track;
 return `<div class="w band narrow"><div class="phead withic"><span class="ich big">${ic('truck')}</span><div><h1>Track your order</h1><p class="mut">Enter the order number from your confirmation email and the email you ordered with.</p></div></div>
 <form class="box tform" data-f="track"><div class="fld"><label for="tno">Order number</label><input id="tno" required placeholder="TT-10001" value="${o?esc(o.no):''}"></div><div class="fld"><label for="tem">Email</label><input id="tem" type="email" required placeholder="you@example.com"></div><button class="btn s">${ic('search')} Find my order</button></form>
 ${o===false?`<div style="margin-top:16px">${empty('We couldn’t find that order','Check the order number and email in your confirmation and try again.','/help#contact','Contact us')}</div>`:''}
 ${o?`<div class="box" style="margin-top:16px"><div class="row" style="flex-wrap:wrap"><h3>${esc(o.no)} · ${esc(o.status)}</h3><span class="mut">${esc(o.city)}, ${esc(o.province)} · ${o.country==='CA'?'Canada':'United States'}</span></div>${timeline(o)}${orderLines(o)}</div>`:''}</div>`;
}
function help(){
 const S=STORE;
 const mail=(l,e)=>e?`<a class="cc" href="mailto:${esc(e)}"><span class="ich">${ic('mail')}</span><span><b>${l}</b>${esc(e)}</span></a>`:'';
 return `<div class="w band" style="max-width:980px"><div class="phead withic"><span class="ich big">${ic('chat')}</span><div><h1>Help &amp; information</h1><p class="mut">Shipping, returns, payments and how to reach us.</p></div></div>
 <div class="tm">${logo}<div><b>Tail Trail® is a registered trademark in Canada</b><div class="mut small">Registration No. ${esc(S.trademark)} · Registered ${esc(S.registered)} · Canadian Intellectual Property Office</div></div></div>
 <h2 id="shipping">Shipping</h2><div class="tw box flat"><table class="at stack"><thead><tr><th>Method</th><th>Ships to</th><th>Delivery time</th><th>Price</th></tr></thead><tbody>${SHIP.methods.map(m=>`<tr><td><b>${esc(m.name)}</b></td><td>${m.country==='CA'?'Canada':'United States'}</td><td>${esc(m.eta)}</td><td>${money(m.price)}${m.free?` · free over $${m.country==='CA'?SHIP.freeCA:SHIP.freeUS}`:''}</td></tr>`).join('')}</tbody></table></div>
 ${SHIP.note?`<p class="mut small">${esc(SHIP.note)} Delivery times are carrier estimates.</p>`:''}
 <h2 id="returns">Returns</h2><p>Unopened items can be returned within 30 days of delivery for a full refund. If your pet won’t eat an opened bag of food, contact us and we’ll exchange it for a different recipe. Refunds go back to the original payment method within 5–10 business days of us receiving the return.</p>
 <h2 id="faq">Frequently asked questions</h2>
 <details class="acc"><summary>Which payment methods do you accept?${ic('r','ico chev')}</summary><div><p>${payWords()}. Card payments are processed by Stripe; we never see your card number.</p></div></details>
 <details class="acc"><summary>Do you charge sales tax?${ic('r','ico chev')}</summary><div><p>Yes, for Canadian orders we charge GST, HST, PST or QST based on the delivery province. US orders don’t include Canadian tax; import duties may apply on delivery.</p></div></details>
 <details class="acc"><summary>How do I track my order?${ic('r','ico chev')}</summary><div><p>Use the <a href="/track">order tracking page</a> with your order number and email. You’ll also get an email with the carrier tracking number when the parcel ships.</p></div></details>
 <details class="acc"><summary>Can I change or cancel my order?${ic('r','ico chev')}</summary><div><p>Contact us within 2 hours of ordering and we’ll do our best before it ships.</p></div></details>
 <h2 id="contact">Contact us</h2><div class="ccards">${mail('General info',S.infoEmail||S.email)}${mail('Sales &amp; wholesale',S.salesEmail)}${mail('Customer support',S.supportEmail)}
 ${S.phone?`<a class="cc" href="tel:${esc(S.phone.replace(/[^\d+]/g,''))}"><span class="ich">${ic('phone')}</span><span><b>Phone</b>${esc(S.phone)}</span></a>`:''}
 ${S.whatsapp?`<a class="cc wa" href="https://wa.me/${esc(S.whatsapp.replace(/\D/g,''))}" target="_blank" rel="noopener"><span class="ich">${ic('wa')}</span><span><b>WhatsApp</b>Chat with us</span></a>`:''}
 ${S.hours?`<div class="cc"><span class="ich">${ic('clock')}</span><span><b>Hours</b>${esc(S.hours)}</span></div>`:''}</div>
 ${S.address?`<p class="mut">${esc(S.address)}</p>`:''}</div>`;
}

/* cart drawer */
function drawer(){
 const items=cartItems(),sub=cartSub(),need=SHIP.freeCA-sub;
 $('#dr').innerHTML=`<div class="top"><h3>${ic('cart')} Your cart <span class="mut">(${items.reduce((s,i)=>s+i.q,0)})</span></h3><button class="ib" data-a="cart-close" aria-label="Close cart">${ic('x')}</button></div>
 <div class="items">${st.added&&items.length?`<div class="added">${ic('check')}<span>Added to your cart<br><b>${esc(st.added)}</b></span></div>`:''}${items.length?`<div class="fsbar"><p class="small">${need>0?`You’re <b>${money(need)}</b> away from <b>free shipping</b>`:`${ic('truck')} <b>You’ve unlocked free shipping in Canada</b>`}</p><div class="prog"><i style="width:${Math.min(100,sub/SHIP.freeCA*100)}%"></i></div></div>
 ${items.map((i,k)=>`<div class="ci"><a href="${purl(i.pr)}" class="im" style="background:${tint(i.pr)}">${pic(i.pr)}</a><span><b>${esc(i.n)}</b>${i.size?`<span class="mut small">${esc(i.size)}</span><br>`:''}<span class="qty sm"><button data-a="cq" data-k="${k}" data-d="-1" aria-label="Decrease">−</button><span>${i.q}</span><button data-a="cq" data-k="${k}" data-d="1" aria-label="Increase">+</button></span></span><span class="end"><b>${money(i.p*i.q)}</b><button class="lnk" data-a="crm" data-k="${k}">Remove</button></span></div>`).join('')}`
 :`<div style="margin-top:20px">${empty('Your cart is empty','Find something your pet will love.','/shop','Shop now')}</div>`}</div>
 ${items.length?`<div class="foot"><div class="row tot"><span>Subtotal</span><span>${money(sub)}</span></div><span class="mut small">Shipping and taxes calculated at checkout</span><a class="btn p big" href="/checkout">${ic('shield')} Checkout · ${money(sub)}</a><button class="btn o" data-a="cart-close">Continue shopping</button></div>`:''}`;
}
const openCart=on=>{$('#dr').classList.toggle('on',on);$('#ov').classList.toggle('on',on);document.body.classList.toggle('lock',on);if(on){drawer();st.added=null}};
function hdr(){
 const n=cart.reduce((s,c)=>s+c.q,0);$('#cc').textContent=n||'';$('#wc').textContent=wish.length||'';
 const h=location.pathname;document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===h));
}
function addCart(id,size,q){
 const p=prodById(id);if(!p)return;size=size??(p.sz?p.sz[0][0]:null);
 const ex=cart.find(c=>c.id===id&&c.size===size);if(ex)ex.q+=q;else cart.push({id,size,q});
 persist();hdr();st.added=p.n+(size?' · '+size:'');track('cart',{pid:id});
}

/* router */
let timer;
function go(keep){
 const path=location.pathname.replace(/\/+$/,'')||'/';
 let html,title;
 if(path==='/')html=home();
 else if(['/shop','/shop/dogs','/shop/cats','/deals','/wishlist','/search'].includes(path)||path.startsWith('/c/'))html=shop(path);
 else if(path.startsWith('/p/'))html=pdp(decodeURIComponent(path.slice(3)));
 else if(path==='/checkout')html=checkout();
 else if(path==='/thanks')html=thanks();
 else if(path==='/track')html=trackPage();
 else if(path==='/help')html=help();
 else html=`<div class="w band">${empty('Page not found','The page you’re looking for has moved or doesn’t exist.','/','Back to home')}</div>`;
 app.innerHTML=html;if(path==='/checkout')hidePop();
 document.body.classList.toggle('cof',path==='/checkout');
 if(path.startsWith('/p/')){const p=prodBySlug(decodeURIComponent(path.slice(3)));if(p)title=p.n+' | Tail Trail'}
 else if(path.startsWith('/c/'))title=(CATS[decodeURIComponent(path.slice(3))]||'Shop')+' | Tail Trail';
 else title={'/':'Tail Trail | Pet supplies for dogs and cats in Canada','/shop':'All products | Tail Trail','/shop/dogs':'Dog supplies | Tail Trail','/shop/cats':'Cat supplies | Tail Trail','/deals':'Deals | Tail Trail','/checkout':'Checkout | Tail Trail','/track':'Track your order | Tail Trail','/help':'Help | Tail Trail','/thanks':'Your order | Tail Trail','/wishlist':'Wishlist | Tail Trail','/search':'Search | Tail Trail'}[path];
 if(title)document.title=title;
 if(!keep){if(location.hash&&document.getElementById(location.hash.slice(1)))setTimeout(()=>document.getElementById(location.hash.slice(1)).scrollIntoView(),30);else window.scrollTo(0,0);openCart(false)}
 hdr();mobileBar();initPets();
 clearInterval(timer);
 const s=$('#sls');
 if(s){s.addEventListener('scroll',()=>{const i=Math.round(s.scrollLeft/s.clientWidth);document.querySelectorAll('#dots button').forEach((b,k)=>b.classList.toggle('on',k===i));[...s.children].forEach((c,k)=>c.classList.toggle('cur',k===i))},{passive:true});
  if(!RM)timer=setInterval(()=>{if(!document.hidden&&!$('#sl:hover'))slide(1)},6000)}
 if(path==='/checkout'&&!keep)track('checkout');
}
function nav(url,replace){
 const u=new URL(url,location.href);
 if(u.pathname+u.search===location.pathname+location.search&&!u.hash){go();return}
 history[replace?'replaceState':'pushState'](null,'',u.pathname+u.search+u.hash);
 if(u.pathname==='/search')st.q=u.searchParams.get('q')||'';
 if(u.pathname==='/thanks')loadOrder();
 go();track('view');
}
function slide(d,to){const s=$('#sls');if(!s)return;const n=s.children.length,i=Math.round(s.scrollLeft/s.clientWidth);const t=to??((i+d+n)%n);s.scrollTo({left:t*s.clientWidth,behavior:RM?'auto':'smooth'})}

async function placeOrder(){
 const f=$('#cof');
 if(!f.checkValidity()){f.reportValidity();return}
 const v=formVals();save('tt_contact',v);
 st.co.busy=true;st.co.err='';go(true);
 try{
  const r=await api('/api/checkout',{method:'POST',body:{email:v.em,firstName:v.fn,lastName:v.ln,phone:v.ph,address1:v.ad,address2:v.ad2,city:v.city,province:st.co.prov,postal:v.pz,country:st.co.country,shippingMethod:st.co.ship,payment:st.co.pay,code:st.co.pct?st.co.code:'',newsletter:!!$('#nl')?.checked,items:cart.map(c=>({id:c.id,size:c.size,qty:c.q}))}});
  if(['etransfer','cod'].includes(st.co.pay)){cart=[];persist()}
  else save('tt_pending',{at:Date.now()});
  location.href=r.redirect;
 }catch(e){st.co.busy=false;st.co.err=e.message;go(true);for(const[k,x] of Object.entries(v)){const i=document.getElementById(k);if(i)i.value=x}window.scrollTo({top:0,behavior:'smooth'})}
}

/* search suggestions */
function suggest(q){
 const box=$('#sugg');q=q.trim().toLowerCase();
 if(q.length<2){box.hidden=true;return}
 const L=products.filter(p=>(p.n+' '+CATS[p.cat]).toLowerCase().includes(q)).slice(0,6);
 const C=CATLIST.filter(c=>c.name.toLowerCase().includes(q)).slice(0,3);
 if(!L.length&&!C.length){box.hidden=true;return}
 box.innerHTML=C.map(c=>`<a href="/c/${esc(c.k)}" class="sc"><span class="ich">${ic(c.icon)}</span>${esc(c.name)}</a>`).join('')+L.map(p=>`<a href="${purl(p)}"><span class="im" style="background:${tint(p)}">${pic(p)}</span><span><b>${esc(p.n)}</b><span class="mut small">${money(fromP(p))}</span></span></a>`).join('');
 box.hidden=false;
}

/* chat assistant + WhatsApp */
const chatLog=load('tt_chat',[]);
function fab(){
 const f=$('#fab');let h='';
 if(CHAT.whatsapp)h+=`<a class="fb wa" href="https://wa.me/${esc(CHAT.whatsapp)}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ic('wa')}<span>WhatsApp</span></a>`;
 if(CHAT.on)h+=`<button class="fb ch" data-a="chat" aria-label="Ask a question"><i class="fpet">${petHead('dog','wink')}</i><b class="fl">Ask a question</b><i class="fbub" aria-hidden="true">Woof! Need help?</i></button>`;
 f.innerHTML=h;
}
const chatMsg=m=>`<div class="m ${m.role}${m.fresh?' fresh':''}">${m.role==='bot'?`<span class="bav">${petHead(m.pet||'dog')}</span>`:''}<div class="bub">${esc(m.text).replace(/\n/g,'<br>')}</div>${(m.products||[]).length?`<div class="cprods">${m.products.map(p=>`<div class="cp"><a href="/p/${esc(p.slug)}" class="im" style="background:${TINT[p.id%3]}">${p.img?`<img src="${esc(p.img)}" alt="">`:art(p.art,p.c)}</a><span><a href="/p/${esc(p.slug)}"><b>${esc(p.n)}</b></a><span class="mut small">${p.from?'From ':''}${money(p.p)}</span></span><button class="btn s sm" data-a="add" data-id="${p.id}">${ic('cart')}</button></div>`).join('')}</div>`:''}${(m.links||[]).length?`<div class="clinks">${m.links.map(l=>`<a href="${esc(l.href)}">${esc(l.label)} ${ic('arw')}</a>`).join('')}</div>`:''}</div>`;
function chatUI(open){
 const c=$('#chat');c.hidden=!open;$('#fab').classList.toggle('hide',open);
 if(!open)return;
 const log=chatLog.length?chatLog:[{role:'bot',text:CHAT.greeting||'Hi! How can I help?'}];
 c.innerHTML=`<div class="chd"><span class="av">${petHead('dog','nod')}</span><div><b>${esc(CHAT.botName||'Trail Buddy')}</b><span class="small"><i class="dot"></i> Online · replies instantly</span></div><button class="ib" data-a="chatx" aria-label="Close chat">${ic('x')}</button></div>
 <div class="cbody" id="cbody"><div class="cwel" aria-hidden="true">${petBody('dog','wd')}${petBody('cat','wc')}<span class="fhearts">${HEARTS(5)}</span></div>${log.map(chatMsg).join('')}</div>
 <div class="quick">${['Shipping','Returns','Track my order','Dog food','Cat toys','Payment options'].map(q=>`<button data-a="cq2" data-q="${q}">${q}</button>`).join('')}</div>
 <form class="cin" data-f="chat"><input id="cmsg" placeholder="Ask about a product…" autocomplete="off" aria-label="Your message" maxlength="400"><button class="btn p" aria-label="Send">${ic('send')}</button></form>
 ${CHAT.whatsapp?`<a class="cwa" href="https://wa.me/${esc(CHAT.whatsapp)}" target="_blank" rel="noopener">${ic('wa')} Prefer a person? Chat on WhatsApp</a>`:''}`;
 const b=$('#cbody');b.scrollTop=b.scrollHeight;setTimeout(()=>$('#cmsg')?.focus(),50);
}
async function ask(text){
 text=text.trim();if(!text)return;
 const b=$('#cbody');
 chatLog.push({role:'user',text});b.insertAdjacentHTML('beforeend',chatMsg({role:'user',text})+`<div class="m bot typing" id="typing"><div class="bub"><span class="rtrack"><span class="runner">${petBody(Math.random()<.5?'dog':'cat')}</span></span><span class="small mut">Fetching your answer…</span></div></div>`);b.scrollTop=b.scrollHeight;
 try{const r=await api('/api/chat',{method:'POST',body:{message:text,history:chatLog.slice(-7,-1)}});
  const m={role:'bot',text:r.reply,products:r.products,links:r.links};chatLog.push(m);$('#typing')?.remove();b.insertAdjacentHTML('beforeend',chatMsg({...m,fresh:1}))}
 catch(e){$('#typing')?.remove();b.insertAdjacentHTML('beforeend',chatMsg({role:'bot',text:e.message}))}
 save('tt_chat',chatLog.slice(-20));b.scrollTop=b.scrollHeight;
}

/* events */
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(a&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0&&!a.target&&!a.hasAttribute('download')){
  const u=new URL(a.href,location.href);
  if(u.origin===location.origin&&!/^\/(admin|api|uploads|setup)/.test(u.pathname)&&!/\.\w{2,4}$/.test(u.pathname)){
   e.preventDefault();$('#sugg').hidden=true;if(!$('#chat').hidden&&!a.closest('#chat')===false&&innerWidth<640)chatUI(false);nav(u.href);return}
 }
 const b=e.target.closest('[data-a]');if(!b)return;const act=b.dataset.a,id=+b.dataset.id;
 if(act==='add'){addCart(id,null,1);celebrate(b,prodById(id),null,1)}
 else if(act==='buy'){addCart(id,null,1);nav('/checkout')}
 else if(act==='wish'){e.preventDefault();wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];persist();const on=wish.includes(id);document.querySelectorAll(`[data-a="wish"][data-id="${id}"]`).forEach(x=>{x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});hdr();toast(on?'Saved to wishlist':'Removed from wishlist')}
 else if(act==='cart-open')openCart(true);
 else if(act==='cart-close')openCart(false);
 else if(act==='cq'){const c=cart[+b.dataset.k];c.q+= +b.dataset.d;if(c.q<1)cart.splice(+b.dataset.k,1);persist();hdr();drawer();updCo()}
 else if(act==='crm'){cart.splice(+b.dataset.k,1);persist();hdr();drawer();updCo()}
 else if(act==='sp')slide(-1);else if(act==='sn')slide(1);else if(act==='sd')slide(0,+b.dataset.i);
 else if(act==='htab'){st.tab=b.dataset.k;go(true)}
 else if(act==='size'){st.pdp.size=b.dataset.s;go(true)}
 else if(act==='img'){st.pdp.img=+b.dataset.i;go(true)}
 else if(act==='ptab'){st.pdp.tab=b.dataset.k;const p=prodById(st.pdp.id);$('#ptp').innerHTML=ptab(p,st.pdp.tab);document.querySelectorAll('[data-a="ptab"]').forEach(x=>{const on=x.dataset.k===st.pdp.tab;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)})}
 else if(act==='pq'){st.pdp.q=Math.max(1,st.pdp.q+ +b.dataset.d);$('#pqv').textContent=st.pdp.q}
 else if(act==='padd'){addCart(st.pdp.id,st.pdp.size,st.pdp.q);celebrate(b,prodById(st.pdp.id),st.pdp.size,st.pdp.q)}
 else if(act==='apx')hidePop();
 else if(act==='apview'){hidePop();openCart(true)}
 else if(act==='pbuy'){addCart(st.pdp.id,st.pdp.size,st.pdp.q);nav('/checkout')}
 else if(act==='apt'){st.co.apt=true;const v=formVals();save('tt_contact',v);go(true);$('#ad2')?.focus()}
 else if(act==='sumt'){st.co.sum=!st.co.sum;$('#sum').innerHTML=summary()}
 else if(act==='chat')chatUI(true);
 else if(act==='chatx')chatUI(false);
 else if(act==='cq2')ask(b.dataset.q);
});
document.addEventListener('change',e=>{
 const t=e.target,c=t.dataset.c;if(!c)return;
 if(c==='fmax'){st.f.max=+t.value;go(true)}else if(c==='fstock'){st.f.stock=t.checked;go(true)}else if(c==='fsort'){st.f.sort=t.value;go(true)}
 else if(c==='country'){st.co.country=t.value;st.co.prov=t.value==='CA'?'ON':'NY';const v=formVals();save('tt_contact',v);go(true)}
 else if(c==='prov'){st.co.prov=t.value;updCo()}
 else if(c==='ship'){st.co.ship=t.value;updCo()}
 else if(c==='pay'){st.co.pay=t.value;const v=formVals();save('tt_contact',v);go(true)}
});
document.addEventListener('input',e=>{if(e.target.id==='fmax')$('#mx').textContent=money(+e.target.value);if(e.target.id==='q')suggest(e.target.value)});
document.addEventListener('mousemove',e=>{const m=e.target.closest('#gmain');if(!m||RM)return;const r=m.getBoundingClientRect(),z=m.querySelector('img,.zoom');if(!z)return;z.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;m.classList.add('zooming')});
document.addEventListener('mouseout',e=>{const m=e.target.closest('#gmain');if(m&&!m.contains(e.relatedTarget))m.classList.remove('zooming')});
document.addEventListener('focusout',e=>{if(e.target.id==='q')setTimeout(()=>{$('#sugg').hidden=true},200)});
document.addEventListener('submit',async e=>{
 const f=e.target.dataset.f;if(!f)return;e.preventDefault();const v=id=>(document.getElementById(id)?.value||'').trim();
 if(f==='search'){const q=v('q');if(!q)return;$('#sugg').hidden=true;track('search',{path:q.slice(0,100)});nav('/search?q='+encodeURIComponent(q))}
 else if(f==='news'){try{await api('/api/newsletter',{method:'POST',body:{email:v('nem')}});e.target.innerHTML='<p class="joined">You’re on the list. Use code <b>WELCOME10</b> at checkout.</p>'}catch(err){toast(err.message)}}
 else if(f==='est'){const z=v('pc').toUpperCase(),r=$('#estr');
  const country=/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(z)?'CA':/^\d{5}(-\d{4})?$/.test(z)?'US':'';
  r.innerHTML=country?SHIP.methods.filter(m=>m.country===country).map(m=>`<div class="row"><span>${esc(m.name)}</span><b>${esc(m.eta)}</b></div>`).join(''):'Enter a Canadian postal code (A1A 1A1) or a US ZIP code (12345).'}
 else if(f==='promo'){const c=v('code').toUpperCase();if(!c){st.co.code='';st.co.pct=0;updCo();return}
  try{const d=await api('/api/discount',{method:'POST',body:{code:c}});st.co.code=d.code;st.co.pct=+d.percent;toast(`${d.code} applied: ${+d.percent}% off`)}catch(err){st.co.code='';st.co.pct=0;toast(err.message)}updCo()}
 else if(f==='order')placeOrder();
 else if(f==='track'){try{st.track=await api(`/api/track?no=${encodeURIComponent(v('tno').toUpperCase())}&email=${encodeURIComponent(v('tem'))}`)}catch(err){st.track=false}go(true)}
 else if(f==='chat'){const t=v('cmsg');$('#cmsg').value='';ask(t)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){openCart(false);if(!$('#chat').hidden)chatUI(false)}if($('#sls')&&e.target===document.body){if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)}});
addEventListener('popstate',()=>{const u=new URL(location.href);if(u.pathname==='/search')st.q=u.searchParams.get('q')||'';if(u.pathname==='/thanks'&&!st.order)loadOrder();go()});

/* static bits */
function staticBits(){
 const S=STORE;
 $('#trust').innerHTML=[['truck',`Free shipping over $${SHIP.freeCA}`,'Across Canada, fully tracked'],['ret','30-day easy returns','On unopened items'],['shield','Secure checkout',payWords()],['leaf','Canadian brand','Ships to Canada & the US']].map(([i,a,b])=>`<div><span class="tic">${ic(i)}</span><p><b>${a}</b><span>${b}</span></p></div>`).join('');
 document.querySelectorAll('footer [data-i],#nav [data-i]').forEach(a=>{if(!a.querySelector('svg'))a.insertAdjacentHTML('afterbegin',ic(a.dataset.i))});
 $('#pays').innerHTML=[['VISA','color:#1a1f71;font-style:italic;font-size:15px'],['<svg width="30" height="18" viewBox="0 0 30 18" aria-label="Mastercard"><circle cx="10" cy="9" r="8" fill="#eb001b"/><circle cx="20" cy="9" r="8" fill="#f79e1b" opacity=".9"/></svg>',''],['AMEX','background:#2e77bc;color:#fff'],['<span style="color:#003087">Pay</span><span style="color:#009cde">Pal</span>','display:flex;font-style:italic'],['Apple Pay','background:#000;color:#fff'],['G Pay','color:#3c4043'],['Interac','background:#fdb913;color:#000'],...(PAY.cod?[['Cash on delivery','font-size:12px;color:#13232a']]:[])].map(([t,c])=>`<span style="${c}">${t}</span>`).join('');
 $('#lg').innerHTML=logoAnim();$('#lg2').innerHTML=logoAnim();$('#qbtn').innerHTML=ic('search');
 if(!$('#trk svg'))$('#trk').insertAdjacentHTML('afterbegin',ic('truck'));if(!$('#wl svg'))$('#wl').insertAdjacentHTML('afterbegin',ic('heart'));if(!$('#cb svg'))$('#cb').insertAdjacentHTML('afterbegin',ic('cart'));
 if(S.tagline)$('#ftag').textContent=S.tagline;
 $('#yr').textContent=new Date().getFullYear();if(S.trademark)$('#tmno').textContent=S.trademark;
 const soc=[['instagram','ig','Instagram'],['facebook','fb','Facebook'],['tiktok','tt','TikTok'],['youtube','yt','YouTube'],['x','xx','X']].filter(([k])=>S[k]);
 $('#soc').innerHTML=soc.map(([k,i,l])=>`<a href="${esc(S[k])}" target="_blank" rel="noopener" aria-label="${l}">${ic(i)}</a>`).join('');
 const row=(i,l,v,href)=>v?`<a ${href?`href="${esc(href)}"`:''} class="crow"><span class="ich">${ic(i)}</span><span><small>${l}</small>${esc(v)}</span></a>`:'';
 $('#fcontact').innerHTML=row('mail','Info',S.infoEmail||S.email,'mailto:'+(S.infoEmail||S.email))+row('tag','Sales',S.salesEmail,'mailto:'+S.salesEmail)+row('chat','Support',S.supportEmail,'mailto:'+S.supportEmail)+row('phone','Phone',S.phone,'tel:'+String(S.phone||'').replace(/[^\d+]/g,''))+row('wa','WhatsApp',S.whatsapp?'Message us':'',S.whatsapp?'https://wa.me/'+S.whatsapp.replace(/\D/g,''):'')+row('clock','Hours',S.hours);
 const navLinks=$('#nav');navLinks.querySelectorAll('a[href^="/c/"]').forEach(a=>{if(!products.some(p=>p.cat===a.getAttribute('href').slice(3)))a.remove()});
 fab();footerFx();footerPets($('footer.ft'));initPets();
}
function tags(){
 if(SEO.gaId){const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(SEO.gaId);document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',SEO.gaId)}
 if(SEO.pixelId){const f=window.fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};f.push=f;f.loaded=true;f.version='2.0';f.queue=[];const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(s);fbq('init',SEO.pixelId);fbq('track','PageView')}
}

async function loadOrder(){
 const u=new URLSearchParams(location.search),no=u.get('order'),k=u.get('k');
 st.order=null;
 if(!no||!k){st.order=false;return}
 try{st.order=await api(`/api/orders/${encodeURIComponent(no)}?k=${encodeURIComponent(k)}`);
  if(st.order.payment_status==='paid'&&load('tt_pending',null)){cart=[];persist();try{localStorage.removeItem('tt_pending')}catch(e){}}
 }catch(e){st.order=false}
 if(location.pathname==='/thanks')go(true);
}

(async()=>{
 // Old #hash links (from earlier emails and bookmarks) still work.
 const h=location.hash.slice(1),u=new URLSearchParams(location.search);
 if(h==='thanks'&&u.get('order'))history.replaceState(null,'','/thanks'+location.search);
 else if(h==='checkout')history.replaceState(null,'','/checkout'+(u.get('cancelled')?'?cancelled='+encodeURIComponent(u.get('cancelled')):''));
 else if(/^(shop|deals|track|help|wishlist)$/.test(h))history.replaceState(null,'','/'+h);
 else if(h==='shop-dog')history.replaceState(null,'','/shop/dogs');else if(h==='shop-cat')history.replaceState(null,'','/shop/cats');
 else if(h.startsWith('c-'))history.replaceState(null,'','/c/'+h.slice(2));
 try{
  const d=await api('/api/store');
  products=d.products;SHIP=d.shipping;STORE=d.store;PAY=d.payments;INV=d.inventory||INV;CHAT=d.chat||{};SEO=d.seo||{};setCats(d.categories);
  if(h.startsWith('p-')){const p=prodById(+h.slice(2));if(p)history.replaceState(null,'',purl(p))}
  cart=cart.filter(c=>prodById(c.id));persist();
  if(STORE.announcement){const a=$('#ann');a.textContent=STORE.announcement;a.hidden=false}
  const q=new URLSearchParams(location.search);
  if(location.pathname==='/search')st.q=q.get('q')||'';
  if(location.pathname==='/checkout'&&q.get('cancelled')){st.co.err='Payment was cancelled. Your cart is still here, so you can try again or choose another payment method.';history.replaceState(null,'','/checkout')}
  staticBits();tags();petFx();
  if(location.pathname==='/thanks')loadOrder();
  go();track('view');
 }catch(e){console.error(e);app.innerHTML=`<div class="w band">${empty('The store is taking a short break','We couldn’t load products just now. Please refresh in a minute.','/','Refresh')}</div>`}
})();
}
