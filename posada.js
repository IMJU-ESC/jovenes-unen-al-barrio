const style="*{box-sizing:border-box}\n:host{display:block;position:fixed;inset:0;overflow:hidden;color:#ffeac5;background:#15091c;font-family:system-ui,sans-serif;isolation:isolate}\n.backdrop{position:absolute;inset:0;overflow:hidden;background:\nradial-gradient(ellipse at 50% 117%,#cf674d77,transparent 46%),\nradial-gradient(ellipse at 50% 22%,#8d384b 0,#55152f 32%,#2b0c25 60%,#0c0817 97%)}\n.backdrop:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(91deg,#260b2811 0%,#ffad9709 3%,#12052433 6%,transparent 9%);mask-image:linear-gradient(#000,transparent 90%)}\n.beam{position:absolute;top:-9vh;left:-15vw;transform-origin:50% 0;width:58vw;height:140vh;background:linear-gradient(177deg,#ffebae52,transparent 73%);mask-image:linear-gradient(90deg,transparent 2%,#000 48%,transparent 98%);clip-path:polygon(47% 0,53% 0,100% 100%,0 100%);animation:sweep 12s ease-in-out infinite alternate;transform:rotate(-19deg)}\n.mirror{position:absolute;inset:0;transform:scaleX(-1)}.mirror .beam{animation-delay:-7s;animation-duration:14s}\ncanvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.trim{position:absolute;inset:2.8vmin;border:1px solid #f7ca7e58}\n.trim:before{content:'';position:absolute;inset:5px;border:1px solid #f7ca7e35}\n.corner{position:absolute;width:15vmin;height:15vmin;top:-1px;left:-1px;color:#ffdf9a}\n.corner.b{left:auto;right:-1px;transform:scaleX(-1)}\n.corner.c{top:auto;bottom:-1px;transform:scaleY(-1)}\n.corner.d{top:auto;bottom:-1px;left:auto;right:-1px;transform:scale(-1)}\n.chain{position:absolute;top:-1%;left:var(--x);height:var(--y);width:0;transform-origin:50% 0;animation:sway var(--time) ease-in-out infinite alternate;animation-delay:var(--delay)}\n.chain:before{content:'';position:absolute;top:0;bottom:0;left:0;width:1px;background:linear-gradient(#d8a15a66,#fff3bb,#bc8137)}\n.chain:after{content:'';position:absolute;left:-.33vmin;bottom:7vmin;transform:rotate(45deg);width:.72vmin;height:.72vmin;background:#ffdf9a;box-shadow:0 0 9px #ffde9a}\n.chain svg{position:absolute;width:var(--size);bottom:0;transform:translate(-50%,88%);overflow:visible;filter:drop-shadow(0 8px 14px #10041555)}\n.chain.star svg{transform:translate(-50%,51%);animation:twinkle 5s ease-in-out infinite alternate;animation-delay:var(--delay)}\n.crown{position:absolute;left:50%;top:16.5%;width:min(39vw,64vh);transform:translate(-50%,-50%)}\n.crown svg{display:block;width:100%;overflow:visible}\n.crown .sun{animation:shine 4s ease-in-out infinite alternate;transform-origin:center}\nh1{position:absolute;top:45%;left:50%;margin:0;transform:translate(-50%,-50%);width:min(52vw,90vh);line-height:1;filter:drop-shadow(0 3px 1px #2a081a) drop-shadow(0 8px 16px #2c081a70)}\nh1 svg{width:100%;display:block;overflow:visible}\n.yearline{display:flex;align-items:center;justify-content:center;gap:3.6%;margin-top:5%}\n.yearline svg{width:56%}\n.yearline:before,.yearline:after{content:'';width:17%;height:1px;background:linear-gradient(90deg,transparent,#facc73)}\n.yearline:after{transform:rotate(180deg)}\n.logos{position:absolute;left:50%;top:79.8%;transform:translate(-50%,-50%);background:linear-gradient(160deg,#e4ad62,#fff1ba 36%,#a06021 59%,#ffe6a9);padding:2px;filter:drop-shadow(0 15px 19px #0c03155c)}\n.logos,.logos>div{clip-path:polygon(0 50%,3% 0,97% 0,100% 50%,97% 100%,3% 100%)}\n.logos>div{display:flex;align-items:center;gap:min(1.45vw,2.7vh);background:linear-gradient(#fffbf2,#fff 44%,#fffdf6);padding:min(1vw,1.8vh) min(3.7vw,6.5vh)}\n.logos img{height:min(5.85vw,10vh);width:min(5.85vw,10vh);object-fit:contain;display:block}\n.logos .imju{width:min(4.65vw,8vh)}\n.logos .jovenes{width:min(11.6vw,20vh);height:min(5.45vw,9.4vh)}\n.logos i{width:1px;height:min(4.8vw,8vh);background:linear-gradient(transparent,#ae7535,transparent)}\nfooter{position:absolute;bottom:max(14px,3.8vh);right:3.9vw;display:flex;justify-content:flex-end;gap:.55rem;align-items:center;transition:opacity .44s;flex-wrap:wrap;max-width:92vw}\nbutton,.notice{font:600 14px/1.3 system-ui;border:1px solid #efcd9188;border-radius:99px;background:#190f20eb;color:#fff0c3;padding:12px 18px;margin:0;cursor:pointer}\nbutton:hover,button:focus-visible{color:#231020;background:#ffe3a5}\n.notice{cursor:default;text-align:center;max-width:94vw;position:absolute;top:5vh;left:50%;transform:translateX(-50%);width:max-content}\n.notice:empty{display:none}.idle{cursor:none}.idle footer{opacity:0;pointer-events:none}\n@keyframes sweep{from{transform:rotate(-7deg)}to{transform:rotate(-36deg)}}\n@keyframes sway{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg)}}\n@keyframes shine{from{opacity:.76;transform:scale(.94)}to{opacity:1;transform:scale(1.055)}}\n@keyframes twinkle{from{opacity:.55;filter:drop-shadow(0 0 4px #ffb34d)}to{opacity:1;filter:drop-shadow(0 0 11px #fff2bf)}}\n@media(max-aspect-ratio:5/4){\n h1{width:65vw}.crown{width:51vw;top:20%}\n .chain{height:calc(var(--y) * .75)}\n .logos{top:75%}.logos>div{gap:2vw;padding:1.6vw 5vw}.logos img{width:9vw;height:9vw}\n .logos .imju{width:7vw}.logos .jovenes{width:17vw;height:8vw}\n}\n@media(orientation:portrait){\n h1{width:82vw;top:47%}.crown{width:72vw;top:27%}\n .chain{height:calc(var(--y) * .49)}.chain svg{width:calc(var(--size) * 1.2)}\n .logos{top:69%}.logos>div{gap:2.4vw;padding:2.4vw 5.8vw}.logos img{width:10vw;height:10vw}\n .logos .imju{width:8vw}.logos .jovenes{width:22vw;height:10vw}\n footer{justify-content:center;left:4vw}button{font-size:13px}\n}\n@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}";
const [scriptMark,yearMark]=["<svg xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" viewBox=\"-92 -1512 6246 1544\"><path fill=\"url(#gilt)\" d=\"M338 -652 347 -691H620Q722 -691 801.5 -734.5Q881 -778 936.5 -849.5Q992 -921 1021.0 -1005.5Q1050 -1090 1050 -1172Q1050 -1216 1040.5 -1266.0Q1031 -1316 1006.5 -1360.5Q982 -1405 937.0 -1433.0Q892 -1461 820 -1461H611L279 -39H471V0H-80V-39H89L421 -1461H250V-1500H820Q951 -1500 1052.5 -1463.0Q1154 -1426 1212.0 -1349.0Q1270 -1272 1270 -1152Q1270 -1002 1191.5 -889.5Q1113 -777 967.0 -714.5Q821 -652 620 -652ZM1549 20Q1398 20 1325.0 -72.0Q1252 -164 1252 -299Q1252 -430 1295.5 -546.0Q1339 -662 1414.0 -750.5Q1489 -839 1585.5 -889.5Q1682 -940 1788 -940Q1940 -940 2012.5 -847.5Q2085 -755 2085 -620Q2085 -489 2041.5 -373.0Q1998 -257 1923.0 -168.5Q1848 -80 1751.5 -30.0Q1655 20 1549 20ZM1539 -19Q1594 -19 1645.0 -51.0Q1696 -83 1741.5 -139.0Q1787 -195 1824.5 -267.5Q1862 -340 1889.5 -421.0Q1917 -502 1932.0 -584.0Q1947 -666 1947 -740Q1947 -814 1911.0 -857.0Q1875 -900 1798 -900Q1744 -900 1692.5 -868.0Q1641 -836 1595.5 -780.0Q1550 -724 1512.5 -651.5Q1475 -579 1447.5 -498.0Q1420 -417 1405.0 -335.5Q1390 -254 1390 -179Q1390 -106 1426.5 -62.5Q1463 -19 1539 -19ZM2504 20Q2420 20 2344.5 -6.5Q2269 -33 2221.0 -84.5Q2173 -136 2173 -210Q2173 -254 2199.5 -286.5Q2226 -319 2273 -319Q2314 -319 2340.0 -290.5Q2366 -262 2366 -218Q2366 -172 2337.0 -148.0Q2308 -124 2270 -124Q2244 -124 2222.0 -133.0Q2200 -142 2187.5 -161.0Q2175 -180 2175 -210H2229Q2229 -149 2265.5 -106.5Q2302 -64 2364.5 -42.0Q2427 -20 2503 -20Q2559 -20 2614.5 -38.5Q2670 -57 2707.0 -95.5Q2744 -134 2744 -192Q2744 -248 2711.5 -289.0Q2679 -330 2628.0 -363.0Q2577 -396 2519.5 -427.0Q2462 -458 2411.0 -493.5Q2360 -529 2327.5 -575.0Q2295 -621 2295 -684Q2295 -758 2338.0 -815.5Q2381 -873 2457.0 -905.5Q2533 -938 2631 -938Q2719 -938 2780.5 -911.0Q2842 -884 2874.5 -843.0Q2907 -802 2907 -760Q2907 -706 2879.5 -681.5Q2852 -657 2817 -657Q2780 -657 2751.5 -680.5Q2723 -704 2723 -753Q2723 -790 2749.5 -818.5Q2776 -847 2817 -847Q2849 -847 2877.0 -822.5Q2905 -798 2905 -760H2858Q2858 -796 2830.5 -827.5Q2803 -859 2752.5 -878.5Q2702 -898 2631 -898Q2580 -898 2531.0 -882.5Q2482 -867 2450.0 -834.5Q2418 -802 2418 -751Q2418 -701 2449.5 -665.0Q2481 -629 2531.0 -599.5Q2581 -570 2637.5 -540.0Q2694 -510 2744.0 -473.0Q2794 -436 2825.5 -386.0Q2857 -336 2857 -264Q2857 -175 2805.0 -111.5Q2753 -48 2672.0 -14.0Q2591 20 2504 20ZM3258 20Q3128 20 3066.5 -67.5Q3005 -155 3005 -305Q3005 -420 3048.5 -532.5Q3092 -645 3163.5 -737.0Q3235 -829 3321.0 -884.5Q3407 -940 3492 -940Q3566 -940 3607.5 -900.0Q3649 -860 3666.0 -794.5Q3683 -729 3683 -651Q3683 -582 3668.5 -505.5Q3654 -429 3626.5 -354.0Q3599 -279 3561.0 -211.5Q3523 -144 3475.5 -92.0Q3428 -40 3373.5 -10.0Q3319 20 3258 20ZM3288 -38Q3344 -38 3397.0 -75.5Q3450 -113 3496.0 -176.0Q3542 -239 3577.0 -318.5Q3612 -398 3631.5 -483.0Q3651 -568 3651 -648Q3651 -721 3637.0 -775.0Q3623 -829 3593.0 -858.5Q3563 -888 3514 -888Q3462 -888 3410.5 -845.5Q3359 -803 3313.5 -731.5Q3268 -660 3232.5 -573.5Q3197 -487 3177.0 -397.5Q3157 -308 3157 -230Q3157 -135 3192.0 -86.5Q3227 -38 3288 -38ZM3693 20Q3623 20 3590.0 -18.0Q3557 -56 3557 -116Q3557 -133 3558.0 -146.5Q3559 -160 3561 -170L3590 -331L3641 -486L3670 -668L3731 -920H3900L3683 -104Q3679 -89 3679 -72Q3679 -55 3688.5 -42.5Q3698 -30 3720 -30Q3764 -30 3802.0 -60.0Q3840 -90 3877.0 -153.5Q3914 -217 3954 -319L3992 -306Q3949 -191 3905.5 -119.0Q3862 -47 3811.0 -13.5Q3760 20 3693 20ZM4768 20Q4698 20 4665.0 -18.0Q4632 -56 4632 -116Q4632 -124 4632.5 -139.0Q4633 -154 4636 -170L4665 -331L4730 -496L4733 -617L4959 -1461H4794V-1500H5130L4758 -104Q4754 -88 4754 -72Q4754 -56 4763.0 -43.0Q4772 -30 4795 -30Q4839 -30 4877.0 -60.0Q4915 -90 4952.0 -153.5Q4989 -217 5029 -319L5067 -306Q5024 -191 4981.0 -119.0Q4938 -47 4886.5 -13.5Q4835 20 4768 20ZM4334 20Q4204 20 4142.0 -67.5Q4080 -155 4080 -305Q4080 -420 4123.5 -532.5Q4167 -645 4238.5 -737.0Q4310 -829 4396.0 -884.5Q4482 -940 4567 -940Q4640 -940 4681.5 -901.0Q4723 -862 4740.5 -796.5Q4758 -731 4758 -651Q4758 -582 4743.5 -505.5Q4729 -429 4702.0 -354.0Q4675 -279 4637.0 -211.5Q4599 -144 4551.5 -92.0Q4504 -40 4449.5 -10.0Q4395 20 4334 20ZM4363 -38Q4419 -38 4472.0 -75.5Q4525 -113 4571.0 -176.0Q4617 -239 4652.0 -318.5Q4687 -398 4706.5 -483.0Q4726 -568 4726 -648Q4726 -721 4712.0 -775.0Q4698 -829 4668.0 -858.5Q4638 -888 4589 -888Q4537 -888 4486.0 -845.0Q4435 -802 4389.5 -731.0Q4344 -660 4308.5 -573.0Q4273 -486 4253.0 -397.0Q4233 -308 4233 -230Q4233 -135 4266.0 -86.5Q4299 -38 4363 -38ZM5408 20Q5278 20 5216.5 -67.5Q5155 -155 5155 -305Q5155 -420 5198.5 -532.5Q5242 -645 5313.5 -737.0Q5385 -829 5471.0 -884.5Q5557 -940 5642 -940Q5716 -940 5757.5 -900.0Q5799 -860 5816.0 -794.5Q5833 -729 5833 -651Q5833 -582 5818.5 -505.5Q5804 -429 5776.5 -354.0Q5749 -279 5711.0 -211.5Q5673 -144 5625.5 -92.0Q5578 -40 5523.5 -10.0Q5469 20 5408 20ZM5438 -38Q5494 -38 5547.0 -75.5Q5600 -113 5646.0 -176.0Q5692 -239 5727.0 -318.5Q5762 -398 5781.5 -483.0Q5801 -568 5801 -648Q5801 -721 5787.0 -775.0Q5773 -829 5743.0 -858.5Q5713 -888 5664 -888Q5612 -888 5560.5 -845.5Q5509 -803 5463.5 -731.5Q5418 -660 5382.5 -573.5Q5347 -487 5327.0 -397.5Q5307 -308 5307 -230Q5307 -135 5342.0 -86.5Q5377 -38 5438 -38ZM5843 20Q5773 20 5740.0 -18.0Q5707 -56 5707 -116Q5707 -133 5708.0 -146.5Q5709 -160 5711 -170L5740 -331L5791 -486L5820 -668L5881 -920H6050L5833 -104Q5829 -89 5829 -72Q5829 -55 5838.5 -42.5Q5848 -30 5870 -30Q5914 -30 5952.0 -60.0Q5990 -90 6027.0 -153.5Q6064 -217 6104 -319L6142 -306Q6099 -191 6055.5 -119.0Q6012 -47 5961.0 -13.5Q5910 20 5843 20Z\"/></svg>","<svg xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" viewBox=\"71 -724 7392 748\"><path fill=\"url(#gilt)\" d=\"M83 0V-700H245V0ZM671 0V-700H805L1103 -206H1032L1325 -700H1458L1460 0H1308L1307 -467H1335L1101 -74H1028L789 -467H823V0ZM2015 12Q1944 12 1884.5 -14.5Q1825 -41 1787 -90L1877 -198Q1906 -160 1938.0 -140.5Q1970 -121 2007 -121Q2106 -121 2106 -237V-570H1860V-700H2267V-246Q2267 -116 2203.0 -52.0Q2139 12 2015 12ZM2998 12Q2849 12 2765.0 -71.0Q2681 -154 2681 -308V-700H2843V-314Q2843 -214 2884.0 -170.0Q2925 -126 2999 -126Q3073 -126 3114.0 -170.0Q3155 -214 3155 -314V-700H3315V-308Q3315 -154 3231.0 -71.0Q3147 12 2998 12ZM4228 0V-105L4498 -360Q4530 -389 4545.0 -412.0Q4560 -435 4565.5 -454.0Q4571 -473 4571 -489Q4571 -531 4542.5 -553.5Q4514 -576 4459 -576Q4415 -576 4377.5 -559.0Q4340 -542 4314 -506L4196 -582Q4236 -642 4308.0 -677.0Q4380 -712 4474 -712Q4552 -712 4610.5 -686.5Q4669 -661 4701.5 -615.0Q4734 -569 4734 -505Q4734 -471 4725.5 -437.5Q4717 -404 4691.5 -367.0Q4666 -330 4617 -284L4393 -73L4362 -132H4757V0ZM5384 12Q5298 12 5230.0 -30.5Q5162 -73 5123.0 -154.0Q5084 -235 5084 -350Q5084 -465 5123.0 -546.0Q5162 -627 5230.0 -669.5Q5298 -712 5384 -712Q5471 -712 5538.5 -669.5Q5606 -627 5645.0 -546.0Q5684 -465 5684 -350Q5684 -235 5645.0 -154.0Q5606 -73 5538.5 -30.5Q5471 12 5384 12ZM5384 -125Q5425 -125 5455.5 -148.0Q5486 -171 5503.5 -221.0Q5521 -271 5521 -350Q5521 -429 5503.5 -479.0Q5486 -529 5455.5 -552.0Q5425 -575 5384 -575Q5344 -575 5313.5 -552.0Q5283 -529 5265.5 -479.0Q5248 -429 5248 -350Q5248 -271 5265.5 -221.0Q5283 -171 5313.5 -148.0Q5344 -125 5384 -125ZM6017 0V-105L6287 -360Q6319 -389 6334.0 -412.0Q6349 -435 6354.5 -454.0Q6360 -473 6360 -489Q6360 -531 6331.5 -553.5Q6303 -576 6248 -576Q6204 -576 6166.5 -559.0Q6129 -542 6103 -506L5985 -582Q6025 -642 6097.0 -677.0Q6169 -712 6263 -712Q6341 -712 6399.5 -686.5Q6458 -661 6490.5 -615.0Q6523 -569 6523 -505Q6523 -471 6514.5 -437.5Q6506 -404 6480.5 -367.0Q6455 -330 6406 -284L6182 -73L6151 -132H6546V0ZM7186 12Q7090 12 7019.5 -28.0Q6949 -68 6911.0 -145.0Q6873 -222 6873 -335Q6873 -456 6918.5 -540.0Q6964 -624 7044.5 -668.0Q7125 -712 7230 -712Q7286 -712 7337.0 -700.0Q7388 -688 7425 -664L7365 -545Q7336 -565 7303.0 -572.5Q7270 -580 7234 -580Q7143 -580 7090.0 -525.0Q7037 -470 7037 -362Q7037 -344 7037.5 -322.0Q7038 -300 7043 -278L6998 -320Q7017 -359 7047.0 -385.5Q7077 -412 7118.5 -425.5Q7160 -439 7210 -439Q7278 -439 7332.0 -412.0Q7386 -385 7418.5 -336.0Q7451 -287 7451 -221Q7451 -150 7415.5 -97.5Q7380 -45 7320.5 -16.5Q7261 12 7186 12ZM7177 -109Q7211 -109 7237.5 -121.5Q7264 -134 7279.0 -158.0Q7294 -182 7294 -213Q7294 -261 7261.5 -289.5Q7229 -318 7175 -318Q7139 -318 7112.0 -304.5Q7085 -291 7069.5 -267.5Q7054 -244 7054 -213Q7054 -183 7069.0 -159.5Q7084 -136 7111.0 -122.5Q7138 -109 7177 -109Z\"/></svg>"];

function composition(reduced){
  const star='<path d="M0 -48 L5 -8 25 -25 9 -4 39 0 9 4 25 25 5 8 0 48 -5 8 -25 25 -9 4 -39 0 -9 -4 -25 -25 -5 -8Z" fill="url(#gilt)"/><path d="M0 -47V47L5 8 0 0 38 0 9 -4 0 0 5 -8Z" fill="#fffae2"/>';
  const corner='<path fill="none" stroke="currentColor" stroke-width=".88" d="M0 100V0H100 M4 70V22H12V12H22V4H70 M0 34L34 0 M0 27L27 0 M0 2L35 37M0 6L20 40 M6 0L40 20"/><path fill="currentColor" d="M32 33l4 -4 4 4 -4 5Z M59 0l6 -2 6 2 -6 2Z M0 59l2 6 -2 6 -2 -6Z"/>';
  const defs='<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+
    '<linearGradient id="gilt" x1="0" x2=".16" y1="0" y2="1"><stop stop-color="#ffe7a0"/><stop offset=".28" stop-color="#fff9de"/><stop offset=".54" stop-color="#fbd88d"/><stop offset=".75" stop-color="#d99b4e"/><stop offset=".92" stop-color="#ffedaf"/><stop offset="1" stop-color="#ffd388"/></linearGradient>'+
    '<linearGradient id="foil" x1="0" x2="1" y1="0" y2=".12"><stop stop-color="#804016"/><stop offset=".2" stop-color="#d09549"/><stop offset=".38" stop-color="#fff6b6"/><stop offset=".55" stop-color="#ca8a35"/><stop offset=".79" stop-color="#884716"/><stop offset="1" stop-color="#f9dc93"/></linearGradient>'+
    '<radialGradient id="gold" cx=".34" cy=".22" r=".82"><stop stop-color="#fffae0"/><stop offset=".24" stop-color="#f7c173"/><stop offset=".57" stop-color="#c68136"/><stop offset=".86" stop-color="#7e341b"/><stop offset="1" stop-color="#efb164"/></radialGradient>'+
    '<radialGradient id="ruby" cx=".32" cy=".25" r=".82"><stop stop-color="#ffc58f"/><stop offset=".1" stop-color="#da6072"/><stop offset=".35" stop-color="#962443"/><stop offset=".78" stop-color="#3c0a24"/><stop offset=".92" stop-color="#5e1630"/><stop offset="1" stop-color="#df8753"/></radialGradient>'+
    '<radialGradient id="sun"><stop stop-color="#fffaca"/><stop offset=".23" stop-color="#ffc863" stop-opacity=".72"/><stop offset="1" stop-color="#fb9548" stop-opacity="0"/></radialGradient>'+
    '</defs></svg>';
  function bauble(color){
    const ribs=[-38,-26,-12,0,12,26,38].map(n=>'<path d="M0 -46 C'+n*1.33+' -26 '+n*1.33+' 26 0 46"/>').join('');
    const ring=Array.from({length:16},(_,k)=>'<path transform="rotate('+k*22.5+')" d="M0 -44 L5 -35 0 -25 -5 -35Z"/>').join('');
    return '<ellipse cy="-55" rx="4" ry="7" fill="none" stroke="#ffd489"/><path d="M-7 -55H7L10 -43H-10Z" fill="url(#foil)"/>'+
      '<circle r="46" fill="url(#'+color+')" stroke="#eeb671" stroke-width=".75"/>'+
      '<g stroke="#ffde9e" fill="none" stroke-width=".65" opacity=".88">'+(color==='gold'?ribs:ring+'<circle r="25"/><circle r="22"/>')+'</g>'+
      (color==='ruby'?'<g transform="scale(.42)">'+star+'</g>':'<ellipse rx="45" ry="4" stroke="#ffecaf" fill="none" transform="rotate(12)" stroke-dasharray="1.2 2"/>')+
      '<ellipse cx="-19" cy="-29" rx="12" ry="6" transform="rotate(-27 -19 -29)" fill="#fff9e5" opacity=".3"/>';
  }
  const pendants=[[8.4,34,9,'gold'],[14.4,16,5.4,'star'],[20,24,7.7,'ruby'],[26,9,3.6,'star'],[73,11,4.2,'star'],[80,21,7.5,'gold'],[86.4,12,5.4,'star'],[91.5,34,10,'ruby']];
  const strings=pendants.map(([x,y,size,type],j)=>'<div class="chain '+type+'" style="--x:'+x+'%;--y:'+y+'%;--size:'+size+'vmin;--time:'+(5+j%4)+'s;--delay:-'+(j*2.3+1)+'s"><svg viewBox="-50 -50 100 100">'+(type==='star'?star:bauble(type))+'</svg></div>').join('');
  const rays=Array.from({length:36},(_,j)=>'<path d="M0 -32V-'+(j%3?39:47)+'" transform="rotate('+j*10+')" stroke="#ffd67e" stroke-width=".75"/>').join('');
  const crest='<svg viewBox="-200 -55 400 110"><circle r="62" fill="url(#sun)" opacity=".62"/><g class="sun">'+rays+star+'</g>'+
    '<path d="M-190 0H-55M190 0H55M-138 4H-69M138 4H69" stroke="#f7cd84" stroke-width=".6"/>'+
    '<path fill="#ffe2a0" d="M50 0l5 -3 5 3 -5 3Z M-50 0l-5 -3 -5 3 5 3Z M185 0l5 -2 5 2 -5 2Z M-185 0l-5 -2 -5 2 5 2Z"/></svg>';
  const mark=scriptMark.replace('url(#gilt)','url(#sheen)').replace('<path','<defs><linearGradient id="sheen" x1="0" y1="0" x2=".94" y2=".38" spreadMethod="reflect"><stop stop-color="#ffd596"/><stop offset=".26" stop-color="#fff6cf"/><stop offset=".46" stop-color="#ffda8d"/><stop offset=".57" stop-color="#fffbe4"/><stop offset=".66" stop-color="#ffd68a"/><stop offset=".9" stop-color="#e8a756"/><stop offset="1" stop-color="#ffe4a1"/>'+(reduced?'':'<animateTransform attributeName="gradientTransform" type="translate" from="-1.88 -.76" to="0 0" dur="11s" repeatCount="indefinite"/>')+'</linearGradient></defs><path');
  return defs+'<div class="beam"></div><div class="mirror"><div class="beam"></div></div><canvas aria-hidden="true"></canvas>'+
    '<div aria-hidden="true">'+strings+'<div class="trim">'+['a','b','c','d'].map(c=>'<svg class="corner '+c+'" viewBox="0 0 100 100">'+corner+'</svg>').join('')+'</div><div class="crown">'+crest+'</div></div>'+
    '<h1 aria-label="Posada IMJU 2026">'+mark+'<span class="yearline">'+yearMark+'</span></h1>'+
    '<div class="logos"><div><img src="./sspc.webp" alt="Secretaría de Seguridad y Protección Ciudadana"><img src="./escudo.webp" alt="Escudo de Escuinapa"><img src="./municipio.webp" alt="Ayuntamiento de Escuinapa"><img class="imju" src="./imju.webp" alt="IMJU Escuinapa"><i></i><img class="jovenes" src="./juventudes-2030.webp" alt="Juventudes 2030 Nueva Generación"></div></div>';
}

function silk(canvas,reduced){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return ()=>{};
  let w,h,frame,last=-100;
  const tau=Math.PI*2;
  let seed=2030;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const dust=Array.from({length:235},()=>[rand(),rand(),rand(),rand()]);
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=64;
  const pen=sprite.getContext('2d'),glow=pen.createRadialGradient(32,32,0,32,32,32);
  for(const [r,c] of [[0,'#ffffec'],[.14,'#ffe8aa'],[.3,'#ffb73abb'],[1,'#f9993b00']])glow.addColorStop(r,c);
  pen.fillStyle=glow;pen.fillRect(0,0,64,64);
  function draw(ms){
    if(!canvas.isConnected)return;
    if(!reduced)frame=requestAnimationFrame(draw);
    if(ms-last<33)return;
    last=ms;
    const t=ms*.001,u=Math.min(w,h)/900;
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<dust.length;i++){
      const [a,b,c,d]=dust[i];
      const x=(a+.012*Math.sin(t*.33+20*d))*w;
      const y=(1-((b+t*(.007+c*.013))%1))*h;
      if(x>.225*w && x<.775*w && y>.26*h && y<.65*h)continue;
      const small=i%13!==0;
      const size=(small?5+d*11:30+d*52)*u;
      ctx.globalAlpha=(small ? .22:.06)*(.7+.6*Math.sin(t*(.7+c)+b*79))+ (small ? .14:.05);
      ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
      if(i%11===0){
        ctx.fillStyle='#ffce85';ctx.fillRect(x-.4*u,y-7*u,.8*u,14*u);ctx.fillRect(x-5*u,y-.4*u,10*u,.8*u);
      }
    }
    // Dos abanicos de hilos de luz con desplazamiento continuo.
    for(let side=0;side<2;side++){
      ctx.save();
      if(side){ctx.translate(w,0);ctx.scale(-1,1)}
      const wave=t*.32+side*2.6;
      const shimmer=.29+.15*Math.sin(wave);
      const grad=ctx.createLinearGradient(0,0,w*.69,0);
      grad.addColorStop(0,'#e08443');grad.addColorStop(shimmer,'#ffdf99');
      grad.addColorStop(.68,'#d97552');grad.addColorStop(1,'#b3535600');
      ctx.strokeStyle=grad;
      for(let j=0;j<30;j++){
        const a=j/29;
        const y0=.53+a*.37+.045*Math.sin(wave+a*4);
        const y1=.63+.405*a+.1*Math.sin(wave+.8);
        const y2=1.15-.38*a+.06*Math.cos(wave+a*3);
        const y3=.95+a*.16;
        ctx.lineWidth=u*(j%9===0?1.7:.76);
        ctx.globalAlpha=.14+.24*Math.pow(Math.cos(a*5+wave),4);
        ctx.beginPath();ctx.moveTo(-w*.06,h*y0);
        ctx.bezierCurveTo(w*.12,h*y1,w*.18,h*y2,w*.74,h*y3);ctx.stroke();
        for(let k=0;k<5;k++){
          const s=(j*.21+k*.2+t*.026)%1, m=1-s;
          const x=w*(-.06*m*m*m+.36*m*m*s+.54*m*s*s+.74*s*s*s);
          const y=h*(y0*m*m*m+3*y1*m*m*s+3*y2*m*s*s+y3*s*s*s);
          const size=(3+11*Math.pow(Math.sin(wave+j+k),6))*u;
          ctx.globalAlpha=.64*Math.sin(s*Math.PI);
          ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
        }
      }
      ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function resize(){
    const scale=Math.min(devicePixelRatio||1,1920/innerWidth,1200/innerHeight);
    w=canvas.width=Math.round(innerWidth*scale);h=canvas.height=Math.round(innerHeight*scale);
    last=-100;cancelAnimationFrame(frame);draw(performance.now());
  }
  resize();
  window.addEventListener('resize',resize);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize)};
}

export function mountPosada(host,{start,back}={}){
  const root=host.attachShadow({mode:'open'});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML='<style>'+style+'</style><div class="backdrop">'+composition(reduced)+
    '<div class="notice" role="status"></div><footer><button id="full">Pantalla completa</button>'+
    (start?'<button id="go">Iniciar gala</button><button id="back">Volver</button>':'')+'</footer></div>';
  const stage=root.querySelector('.backdrop'),notice=root.querySelector('.notice');
  const full=root.getElementById('full');
  const dispose=silk(root.querySelector('canvas'),reduced);
  const events=new AbortController(),options={signal:events.signal};
  let timer,warning,locked=false,done=false;
  function reveal(){
    clearTimeout(timer);stage.classList.remove('idle');
    timer=setTimeout(()=>stage.classList.add('idle'),2600);
  }
  function warn(msg){
    notice.textContent=msg;clearTimeout(warning);
    warning=setTimeout(()=>notice.textContent='',4800);
  }
  function toggle(){
    const action=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
    action?.catch(()=>warn('Usa F11 para proyectar en pantalla completa.'));
  }
  function sync(){
    full.hidden=!document.fullscreenEnabled;
    full.textContent=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa';
  }
  sync();full.onclick=toggle;
  document.addEventListener('fullscreenchange',sync,options);
  stage.addEventListener('dblclick',e=>{if(!e.target.closest('button'))toggle()},options);
  stage.addEventListener('pointermove',reveal,options);
  stage.addEventListener('pointerdown',reveal,options);
  const ready=performance.now()+900;
  async function begin(){
    if(!start || locked || done || performance.now()<ready)return;
    locked=true;
    try{await start()}catch(error){warn(error instanceof TypeError?'Revisa tu conexión y vuelve a intentar.':error.message)}
    finally{locked=false}
  }
  if(start){
    root.getElementById('go').onclick=begin;
    root.getElementById('back').onclick=()=>{if(!locked)back()};
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!host.isConnected)return;
    if(e.key==='Tab'){reveal();return}
    if(e.key==='f'||e.key==='F'){
      e.preventDefault();if(!e.repeat)toggle();return;
    }
    if(!start || !['PageDown','ArrowRight','ArrowDown',' ','Enter','MediaTrackNext','F5','N','n'].includes(e.key))return;
    if((e.key==='Enter'||e.key===' ') && root.activeElement?.matches('button:focus-visible') && !stage.classList.contains('idle'))return;
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)begin();
  },{capture:true,signal:events.signal});
  reveal();
  return ()=>{done=true;events.abort();clearTimeout(timer);clearTimeout(warning);dispose();host.remove()};
}
