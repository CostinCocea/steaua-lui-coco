# Steaua lui Coco

Deschide pagina cu ?admin pentru editor. Salvează settings.json și încarcă fișierul în rădăcina ramurii main, apoi confirmă modificarea pe GitHub. Fișierul și muzica inclusă devin publice. Folosește doar înregistrări pe care ai dreptul să le publici.

Pentru personalizare, adaugă ?de=Ana la adresa paginii.

Sunet ambiental [Windglockenspiel.Koshi](https://commons.wikimedia.org/wiki/File:Windglockenspiel.Koshi.ogg) de Membeth, CC0, redat direct de pe Wikimedia Commons.

Melodii instrumentale redate din partituri aflate în domeniul public, fără înregistrări preluate.

- James Pierpont, [Jingle, Bells](https://hymnary.org/hymn/SoS1918/139), refren, Songs of Service, 1918, nr. 139.
- Franz Gruber, [Stille Nacht](https://hymnary.org/hymn/HCNO1912/515), melodie, Hymns of the Church, 1912, nr. 515.

Scena 3D folosește Three.js r175, distribuit local cu licența MIT din THREE-LICENSE.txt. Trage orizontal pentru a schimba perspectiva. Pentru browsere fără WebGL 2 se păstrează varianta ilustrată.

Modelul din `spruce.js` și încadrarea scenei au ca referință vizuală și tehnică [VivaTok x7](https://vivatok.com/x7/Coco). Ramurile, zăpada, reflexiile și ornamentele se generează local, cu poziții reproductibile. Cu mouse-ul sau pe ecranul tactil, trage de brad pentru a-l roti și de marginea scenei pentru a schimba perspectiva. Săgețile stânga/dreapta rotesc bradul când acesta are focus.

`passes.js` include modulele EffectComposer, RenderPass, UnrealBloomPass și OutputPass din distribuția oficială Three.js r175, sub aceeași licență MIT.
