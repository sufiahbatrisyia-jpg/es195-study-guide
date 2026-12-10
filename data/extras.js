/* Level-5 exercise bank (multi-topic exam challenges), cheat-sheet extras, corrections, WMG case studies. */
window.ES = window.ES || {};
ES.l5 = [
 {t:'Crystal → density → vacancies', ch:['L09','L10'], m:8, q:'Nickel is FCC with R = 0.125 nm and A = 58.69 g/mol. (a) Find a and V<sub>C</sub>. (b) Find the theoretical density. (c) With Q<sub>v</sub> = 1.5 eV, how many vacancies are in 1 m³ at 1200 °C?',
  a:'(a) a = 2R√2 = 0.3536 nm; V<sub>C</sub> = 4.42×10⁻²³ cm³ (4.42×10⁻²⁹ m³) [2]. (b) ρ = 4(58.69)/(4.42×10⁻²³ × 6.023×10²³) = 234.76/26.62 = <b>8.82 g/cm³</b> [2]. (c) N = N<sub>A</sub>ρ/A = 6.023×10²³ × 8.82×10⁶/58.69 = 9.05×10²⁸ m⁻³ [1]; T = 1473 K; exp(−1.5/(8.62×10⁻⁵ × 1473)) = exp(−11.81) = 7.4×10⁻⁶ [2]; N<sub>v</sub> = <b>6.7×10²³ m⁻³</b> [1].'},
 {t:'Tensile test → true stress → design', ch:['L12','L13'], m:8, q:'A 12.8 mm diameter, 50 mm gauge bar: yields at 31.5 kN, maximum load 52.0 kN at a gauge length of 61.0 mm; fracture gauge length 64.5 mm, neck diameter 8.0 mm. Find σ<sub>y</sub>, UTS, %EL, %RA, n and K, and the diameter of a tie carrying 100 kN with N = 2.',
  a:'A₀ = π(6.4)² = 128.7 mm² [1]. σ<sub>y</sub> = 31 500/128.7 = <b>245 MPa</b> [1]; UTS = 52 000/128.7 = <b>404 MPa</b> [1]; %EL = 14.5/50 = <b>29%</b> [1]; A<sub>f</sub> = π(4)² = 50.27 mm², %RA = <b>60.9%</b> [1]; uniform ε = 11/50 = 0.22 → n = ln1.22 = <b>0.199</b>, σ<sub>T</sub> = 404 × 1.22 = 493 MPa, K = 493/0.199<sup>0.199</sup> = 493/0.7254 = <b>680 MPa</b> [2]; σ<sub>w</sub> = 245/2 = 122.5 MPa → A = 816 mm² → d = <b>32.2 mm</b> [1].'},
 {t:'Strengthening route choice', ch:['L16','L17'], m:8, q:'A brass needs σ<sub>y</sub> ≥ 180 MPa. Grain refinement (σ₀ = 25, k<sub>y</sub> = 12.5 MPa·mm<sup>½</sup>) or cold work? (a) What grain size is needed? (b) Give one advantage and one disadvantage of each route. (c) If it is cold worked and later held at 500 °C for 1 h, what happens and why?',
  a:'(a) 180 = 25 + 12.5d<sup>−½</sup> → d<sup>−½</sup> = 12.4 → d = <b>0.0065 mm (6.5 µm)</b> [3]. (b) Grain refinement: raises strength AND toughness / needs controlled recrystallisation and fine grains may coarsen in service. Cold work: simple, large strength gain / ductility falls sharply (brass 68 → ~3% EL) [3]. (c) Brass T<sub>rx</sub> ≈ 450 °C, so at 500 °C for 1 h it recovers, recrystallises (new strain-free grains) and possibly grain growth begins: strength falls toward the annealed value and ductility is restored [2].'},
 {t:'Crack tolerance selection', ch:['L19','L05'], m:8, q:'A thick plate carries 300 MPa. NDT can find surface cracks ≥ 4 mm (Y = 1.1). Candidates: 7075-T651 (σ<sub>y</sub> 495, K<sub>Ic</sub> 24), 2024-T3 (345, 44), Ti-6Al-4V (910, 55), 4340 at 425 °C (1420, 87.4). (a) K<sub>Ic</sub> needed? (b) Which pass, with N = 1.5 on yield? (c) Rank the passers by specific strength (ρ: Al 2.8, Ti 4.4, steel 7.85 g/cm³).',
  a:'(a) K = 1.1 × 300 × √(π × 0.004) = 1.1 × 300 × 0.1121 = <b>37.0 MPa√m</b> [2]. (b) 7075 fails on K<sub>Ic</sub> (24 &lt; 37). 2024 fails on yield (345/1.5 = 230 &lt; 300). Ti (910/1.5 = 607 ✓, 55 ✓) and 4340 (947 ✓, 87.4 ✓) pass [3]. (c) σ<sub>y</sub>/ρ: Ti 910/4.4 = 207; 4340 1420/7.85 = 181 → <b>Ti-6Al-4V best</b> for minimum mass; 4340 is cheaper and tougher [3].'},
 {t:'Performance index from scratch', ch:['L05'], m:8, q:'A solid circular shaft of fixed length must carry torque T without yielding (τ = 2T/(πr³) ≤ σ<sub>y</sub>/2). Minimise mass with r free. (a) Derive M. (b) Gradient on log σ<sub>y</sub> vs log ρ? (c) Which is better: Ti (σ<sub>y</sub> 910, ρ 4400) or steel (σ<sub>y</sub> 1420, ρ 7850)?',
  a:'(a) r³ = 4T/(πσ<sub>y</sub>) → A = πr² = π(4T/π)<sup>⅔</sup>σ<sub>y</sub><sup>−⅔</sup>; m = ALρ ∝ ρ/σ<sub>y</sub><sup>⅔</sup> → <b>maximise M = σ<sub>y</sub><sup>⅔</sup>/ρ</b> [4]. (b) log σ<sub>y</sub> = 1.5 log ρ + 1.5 log M → <b>gradient 1.5</b> [2]. (c) Ti: 910<sup>⅔</sup>/4400 = 93.9/4400 = 0.02134; steel: 1420<sup>⅔</sup>/7850 = 126.3/7850 = 0.01609 → <b>Ti better</b> [2].'},
 {t:'Bonding to properties essay', ch:['L08','L09','L21'], m:6, q:'Explain, using bonding and crystal structure, why Al (FCC, metallic) is ductile and conductive, alumina (Al₂O₃, ionic/covalent) is hard, brittle and insulating, and why both have high melting points.',
  a:'Al: metallic, non-directional bond, free electrons → conduction; FCC has 12 slip systems on close-packed {111} planes → dislocations glide easily → ductile [2]. Al₂O₃: ionic/covalent, directional or charge-constrained bonds → slip would bring like ions together and few slip systems operate → no plasticity → brittle, low K<sub>Ic</sub> (2.7–5); no free electrons → insulator [2]. Both have strong primary bonds (deep E–r well, large E₀) → high T<sub>m</sub> (Al 660 °C; alumina ≈ 2050 °C) [2].'},
 {t:'Fracture surface diagnosis', ch:['L18','L19','L11'], m:6, q:'A steel bracket failed at a fillet. Half the surface is flat and shiny; the rim has a 45° lip. Explain what happened, the role of the fillet, and two design/material changes.',
  a:'The fillet radius was small → stress raiser (σ<sub>m</sub> = 2σ₀√(a/ρ<sub>t</sub>)) → a crack started there [2]. The flat region is fast (brittle-like) propagation; the 45° lip is the final shear overload (max shear stress) [2]. Changes: a larger fillet radius (lower K<sub>t</sub>); a tougher steel or temper (higher K<sub>Ic</sub>, e.g. 4340 tempered at 425 °C); NDT inspection; lower operating stress [2].'},
 {t:'LCA comparison', ch:['L06','L07'], m:6, q:'Compare a 6.3 g Al pod (49.6 MJ per batch, 91% material) and a 5.07 g reusable PET/silicone pod. Give two reasons the −99% claim may be overstated, and two ways to improve the Al pod.',
  a:'Overstated: assumes 100 reuses (user dependent); excludes washing water and energy; excludes coffee and packaging; considers only energy and CO₂, not toxicity; silicone lid landfilled [2 for any two]. Improve Al: 100% recycled content (saves ≈ 22 MJ, over 40%); thinner walls; a take-back scheme for collection; separate grounds before recycling [2 for any two]. Material phase dominates, so mass and recycled content are the levers [2].'}
];
ES.corrections = [
 ['L04 slide 4','Density limit written "< 4 kg m⁻³"','Should be < 4000 kg m⁻³ (as in L03)'],
 ['L04 slide 24','"Yield strength 200 to 1600 GPa"','MPa, not GPa'],
 ['L07 slide 16 (your notes)','Silicone lid volume used 0.2 mm thickness → 4.8×10⁻⁴ kg; total 3.2×10⁻³ kg','The case states 1 mm: V = 1963.5 mm³, m = 2.40×10⁻³ kg, total 5.07×10⁻³ kg'],
 ['L08 slide 11','Bismuth details','Bi atomic number 83, melts ≈ 270 °C'],
 ['L09 slide 12 (your notes)','"BCC APF = 2"','n = 2 atoms per cell; APF = 0.68'],
 ['L09 slide 27 (your notes)','LD[110] FCC = 2/(3R)','Length of [110] = face diagonal = 4R → LD = 1/(2R)'],
 ['LCalc Q3','Unsolved; axis label','Plane through (100),(101),(010),(011) = (110); the axis labelled x at the top is z'],
 ['L14 A6','"20 m" in the strain fraction','The question gives 10 m: ε = 5 mm/10 m = 0.0005 (consistent with the official answer)'],
 ['L17 Q2 (your notes)','"d₀ = 0.0001858 mm"','That is d₀² (mm²); d₀ = 0.013628 mm'],
 ['L20 Q1 (your notes)','K<sub>t</sub> = "200 Pa"','K<sub>t</sub> is dimensionless: 200'],
 ['L20 Q7','Y = 2.49; conclusion says "surface crack"','Y = 2.50 exactly; the crack is internal (a = half length)'],
 ['L20 Q12','Both options labelled "correct answer"','True is the answer'],
 ['Exam 2020 file','Labelled 2020','Its cover says January 2019 (a second, different 2019-style paper)'],
 ['Mock A Q27','Graph reading','σ at ε = 0.005 ≈ 55–60 MPa → option b (30–60 MPa); borderline with c, so check the curve yourself']
];
ES.cheat = {
 constants:[['Avogadro N<sub>A</sub>','6.023×10²³ atoms/mol'],['Boltzmann k','8.62×10⁻⁵ eV/atom·K = 1.38×10⁻²³ J/atom·K'],['g','9.81 m/s²'],['1 eV/atom','96.5 kJ/mol'],['T (K)','T(°C) + 273'],['1 MPa','1 N/mm² = 10⁶ Pa'],['1 GPa','10³ MPa'],['1 nm','10⁻⁹ m = 10⁻⁷ cm'],['1 m³','10⁶ cm³ = 10⁹ mm³'],['g/cm³ → kg/m³','× 1000']],
 cells:[['SC','a = 2R','1','6','0.52','Po'],['BCC','a = 4R/√3','2','8','0.68','α-Fe, Cr, W, Mo'],['FCC','a = 2R√2','4','12','0.74','Cu, Al, Ag, Au, Ni'],['HCP','a = 2R, c/a = 1.633','6','12','0.74','Mg, Ti, Zn, Be']],
 decide:[
  ['"Will it fracture?" (crack + K<sub>Ic</sub>)','σ<sub>c</sub> = K<sub>Ic</sub>/(Y√(πa)); compare with the applied σ'],
  ['"Largest crack allowed?"','a<sub>c</sub> = (1/π)(K<sub>Ic</sub>/Yσ)² (metal); a = 2Eγ<sub>s</sub>/(πσ²) (brittle with γ<sub>s</sub>)'],
  ['"Stress at a crack tip / K<sub>t</sub>"','σ<sub>m</sub> = 2σ₀√(a/ρ<sub>t</sub>); internal crack → a = half-length'],
  ['"Diameter of posts / ties" (strength)','σ<sub>w</sub> = σ<sub>y</sub>/N; A = F/σ<sub>w</sub>; d = √(4A/π); divide the load among members'],
  ['"Elongation limit"','ΔL = FL/(AE) → solve for d or L'],
  ['"UTS + elongation at max load → K, n"','n = ln(1 + ε<sub>u</sub>); σ<sub>T</sub> = UTS(1 + ε<sub>u</sub>); K = σ<sub>T</sub>/nⁿ'],
  ['"Grain size → yield"','σ<sub>y</sub> = σ₀ + k<sub>y</sub>d<sup>−½</sup>; two data rows → solve k<sub>y</sub>, σ₀'],
  ['"Anneal time → grain size"','dⁿ − d₀ⁿ = Kt; two rows → K, d₀'],
  ['"%CW / original thickness"','%CW = (A₀ − A<sub>d</sub>)/A₀; t₀ = t/(1 − CW)'],
  ['"Vacancies"','N = N<sub>A</sub>ρ/A (× volume); N<sub>v</sub> = N e<sup>−Q<sub>v</sub>/kT</sup>'],
  ['"Density / which structure?"','ρ = nA/(V<sub>C</sub>N<sub>A</sub>); solve n → 2 BCC, 4 FCC'],
  ['"Light & stiff / strong" index','Write the constraint, eliminate the free variable, keep only properties']
 ]
};
ES.wmg = [
 {t:'Heat sink for power electronics', ch:'L03', s:'L03:12', p:'Translate the vague needs (200 °C, insulator, conductor, light) into limits → screening leaves only AlN.'},
 {t:'Hydraulic-cylinder tie bars', ch:'L04', s:'L04:9', p:'p = 17 MPa, 60 mm bore → 48 kN, 4 × 8 mm bars → 239 MPa → σ<sub>y</sub> &gt; 240 MPa, &lt; £5/kg → rank by σ<sub>y</sub>/(c<sub>m</sub>ρ) → refine (machinable, threads) → ductile cast iron or low-alloy steel.'},
 {t:'Pressure vessel / drinks can', ch:'L04', s:'L04:10', p:'Thin-walled: axial σ = pr/2t, hoop σ = pr/t.'},
 {t:'Paper-clip eco audit', ch:'L06', s:'L06:16', p:'500 000 clips ≈ 610 kg; the material phase ≈ 72% of energy and CO₂.'},
 {t:'Coffee pods: single-use Al vs reusable PET/silicone', ch:'L07', s:'L07:20', p:'Masses 6.3 g vs 5.07 g; Al material more than 90%; claimed −99%, but critique user behaviour and scope.'},
 {t:'Product examples: paving, windows, bridges, motors, cutting tools, hip implants', ch:'L02', s:'L02:12', p:'Critical vs non-critical properties for each product.'}
];
