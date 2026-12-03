import type { Artist } from '../types/cms';

export const ARTISTS_STACK_ORDER = ["alex-day", "nick-reed"] as const;
export const ARTISTS_SPREAD_ORDER = ["alex-day", "nick-reed", "sophie-rose-hunter", "carl-giddings"] as const;
export const ARTISTS_HUB_ORDER = ["alex-day", "nick-reed", "sophie-rose-hunter", "carl-giddings"] as const;

export const ARTISTS: Artist[] = [
  {
    "slug": "alex-day",
    "name": "Alex Day",
    "firstName": "Alex",
    "lastName": "Day",
    "number": 1,
    "accentColor": "#355342",
    "styles": [
      "Black & Grey",
      "Illustrative",
      "Ornamental",
      "Fine Line"
    ],
    "shortStyles": "Black & Grey · Illustrative",
    "avatar": "/assets/images/6af46eb4e9cb88311ab0a31e_6af46a978cf862bb5fde34c4_alex-day-avatar-v2.avif",
    "portrait": "/assets/images/6af46eb4e9cb88311ab0a322_6af46a907bf1377407e87154_alex-day-profile-v2.avif",
    "portraitAlt": "Alex Day, tattoo artist at Sonder Tattoo London, in glasses and a patterned short-sleeved shirt, arms crossed over his tattooed forearms.",
    "cardImage": "/assets/images/6af46ec73f1f463367f13855_6af46aa0361bc2b63976fbdb_alex-day-card-720-v2.avif",
    "cardAlt": "Alex Day, tattoo artist at Sonder Tattoo London, in glasses and a patterned short-sleeved shirt, arms crossed over his tattooed forearms.",
    "instagramHandle": "@alexdaytattoo",
    "instagramUrl": "https://www.instagram.com/alexdaytattoo/",
    "aboutParagraphs": [
      "Alex has been tattooing for over a decade and brings a calm, meticulous approach to every piece. Whether it's a full portrait or a sleeve of mandalas, the detail is always there."
    ],
    "quote": "“There is no point worrying about what you can’t change. Just be happy with where you are, and get some good tattoos.”",
    "layeredSliderImages": [],
    "miniWall": [
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdb9_6ae23e82cdafc9526b68618d_thigh-floral-leg-sleeve-black-and-grey.avif",
        "alt": "Matching black and grey leg sleeves covering both legs with dense floral and ornamental designs.",
        "title": "Floral Leg Sleeve"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd96_6ae23e7f15b0127961c2251b_forearm-roses-and-butterfly-black-and-grey.avif",
        "alt": "Black and grey roses and a butterfly tattooed along a forearm.",
        "title": "Roses & Butterfly"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cda6_6ae23e83a010748f322f7ec0_upper-arm-carousel-horse-black-and-grey.avif",
        "alt": "Black and grey carousel horse tattoo on an upper arm with the word warrior beneath it.",
        "title": "Carousel Horse"
      },
      {
        "src": "/assets/images/6adf46025f765857a1167f15_6adf4560ec57b6df142e00d3_zippo-lighter_black-grey_alex_d.avif",
        "alt": "Black and grey tattoo of an open engraved Zippo lighter with a flame, on a forearm.",
        "title": "Zippo Lighter"
      },
      {
        "src": "/assets/images/6adf46025f765857a1167f1f_6adf455c887ecb4d3c705a7f_rose_black-grey_alex_d.avif",
        "alt": "Large black and grey rose tattoo with buds and leaves on an upper arm.",
        "title": "Rose"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f24_6adf4244f5450d5ce310a381_unicorn_illustrative_alex_d.avif",
        "alt": "Black and grey rearing unicorn tattoo on a calf.",
        "title": "Unicorn"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f2b_6adf42447938e21e3fc60d6f_swallow_illustrative_alex_d.avif",
        "alt": "Small black and grey swallow in flight tattooed on an inner arm.",
        "title": "Swallow"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f42_6adf455da413bdb39792bf70_scorpion_black-grey_alex_d.avif",
        "alt": "Black and grey scorpion tattoo across a stomach.",
        "title": "Scorpion"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f59_6adf42472c38c5b74a2b08f8_skull-crown-of-thorns_illustrative_alex_d.avif",
        "alt": "Freshly finished black and grey tattoo of a skull with a crown of thorns and a dagger, on a forearm.",
        "title": "Skull & Crown of Thorns"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f65_6adf42485f765857a114dcef_rose-script_illustrative_alex_d.avif",
        "alt": "Black and grey rose tattoo above script lettering on an upper arm.",
        "title": "Rose & Script"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f69_6adf42485f765857a114dd45_rose-butterflies_illustrative_alex_d.avif",
        "alt": "Black and grey rose with butterflies tattooed on a shoulder.",
        "title": "Rose & Butterflies"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f6c_6adf455c8403dc7f4b47ea82_punk-portrait_black-grey_alex_d.avif",
        "alt": "Black and grey portrait tattoo of a punk with a spiked mohawk.",
        "title": "Punk Portrait"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f83_6adf4559be91547a0565d814_deaths-head-moth_black-grey_alex_d.avif",
        "alt": "Black and grey death's head hawkmoth tattooed across a sternum.",
        "title": "Death's Head Moth"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f98_6adf4557f5450d5ce311f020_butterfly-memento-script_black-grey_alex_d.avif",
        "alt": "Black and grey butterfly tattoo above the word memento in blackletter script, on a thigh.",
        "title": "Butterfly & Memento Script"
      },
      {
        "src": "/assets/images/6adf46035f765857a1167f9d_6adf456014b163227b1d4acb_tattoo-machine-script_black-grey_alex_d.avif",
        "alt": "Black and grey tattoo machine on a forearm above the script all our love always.",
        "title": "Tattoo Machine & Script"
      },
      {
        "src": "/assets/images/6adf46045f765857a1167fad_6adf455f2c38c5b74a2c7077_spider_black-grey_alex_d.avif",
        "alt": "Black and grey spider tattoo with sketch style linework on a leg.",
        "title": "Spider"
      },
      {
        "src": "/assets/images/6adf46045f765857a1167fb5_6adf424ac72aab472950a206_mandala_ornamental_alex_d.avif",
        "alt": "Fine line ornamental mandala tattoo running down a lower leg.",
        "title": "Mandala"
      },
      {
        "src": "/assets/images/6adf46281d19bf79a9f544bb_6adf455d28009622e52a1fc0_sacred-heart-swords-roses_black-grey_alex_d.avif",
        "alt": "Black and grey sacred heart tattoo pierced by swords and filled with roses, on a chest.",
        "title": "Sacred Heart, Swords & Roses"
      },
      {
        "src": "/assets/images/6adf46281d19bf79a9f544be_6adf455c6bdad5ff79442e95_sacred-heart-crossed-swords_black-grey_alex_d.avif",
        "alt": "Black and grey sacred heart tattoo with crossed swords and roses on a sternum.",
        "title": "Sacred Heart & Crossed Swords"
      },
      {
        "src": "/assets/images/6adf46281d19bf79a9f544c1_6adf455aee38dd73707e3b85_handshake-flowers_black-grey_alex_d.avif",
        "alt": "Black and grey handshake tattoo framed by flowers across a midriff.",
        "title": "Handshake & Flowers"
      },
      {
        "src": "/assets/images/6adf46281d19bf79a9f544d2_6adf424baa57742b4bd450b2_frankensteins-monster_illustrative_alex_d.avif",
        "alt": "Black and grey portrait tattoo of Frankenstein's monster on a shoulder.",
        "title": "Frankenstein's Monster"
      },
      {
        "src": "/assets/images/6adf46291d19bf79a9f54508_6adf45605f765857a11641de_swallows_black-grey_alex_d.avif",
        "alt": "Black and grey swallows in flight tattooed on an upper arm.",
        "title": "Swallows"
      },
      {
        "src": "/assets/images/6adf46291d19bf79a9f54518_6adf42505368faf84737df5a_butterfly_illustrative_alex_d.avif",
        "alt": "Black and grey butterfly tattoo on a forearm.",
        "title": "Butterfly"
      },
      {
        "src": "/assets/images/6adf46291d19bf79a9f54515_6adf4558ff4813eb1ef3ef1e_butterfly_black-grey_alex_d.avif",
        "alt": "Black and grey butterfly tattoo on an upper arm.",
        "title": "Butterfly"
      },
      {
        "src": "/assets/images/6adf46291d19bf79a9f54522_6adf45583e0f08744fb7c484_butterfly_black-grey_alex_d_2.avif",
        "alt": "Black and grey butterfly tattoo on a forearm.",
        "title": "Butterfly"
      },
      {
        "src": "/assets/images/6adf46291d19bf79a9f54525_6adf455899973abdd753b8f4_butterfly_black-grey_alex_d_3.avif",
        "alt": "Black and grey butterfly tattoo on a forearm.",
        "title": "Butterfly"
      },
      {
        "src": "/assets/images/6adf46291d19bf79a9f54528_6adf455aee38dd73707e3bb6_hanging-spider_black-grey_alex_d.avif",
        "alt": "Black and grey spider tattoo hanging from a thread on an ankle.",
        "title": "Hanging Spider"
      }
    ],
    "reviews": [
      {
        "reviewer": "Tom M",
        "quote": "“Such a vibe and the guys are lovely. I could have stayed there all day! I went to Alex a few years back for my first tattoo and loved it. The girlfriend wanted to get a piece done as a tribute to her late grandfather, and I saw a flash piece that I ended up getting.”",
        "photoSrc": "/assets/images/6ae23f0893de134af6b9cda6_6ae23e83a010748f322f7ec0_upper-arm-carousel-horse-black-and-grey.avif",
        "photoAlt": "Black and grey carousel horse tattoo on an upper arm with the word warrior beneath it.",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Rachel L",
        "quote": "“My daughter’s first tattoo. The environment is clean, calm and welcoming, and Alex booked us in for a quiet time and allowed for breaks. The whole experience was excellent. Professional, friendly and reassuring. My daughter is delighted with her tattoo, exactly as she hoped.”",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Lauren H",
        "quote": "\"Alex listened to exactly what I wanted and gave me several options for my two tattoos, and I'm thrilled with how they're healing. Alex and Nick have great chat so you're in a comfortable atmosphere throughout. I'll go to Sonder for all my future tattoos!\"",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Joe C",
        "quote": "\"Amazing experience being tattooed by Alex. I came in with a really abstract idea and Alex was great to work with, and I left so happy with exactly what I wanted. Super impressed we managed to put my imagination into ink. Couldn't recommend more.\"",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Lee",
        "quote": "\"Alex did an amazing job with my clavicle tattoo, 10/10. Great, chilled staff and an amazing atmosphere. I'll be coming back for more.\"",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      }
    ],
    "nextOrder": [
      "alex-day",
      "nick-reed",
      "sophie-rose-hunter",
      "carl-giddings"
    ]
  },
  {
    "slug": "nick-reed",
    "name": "Nick Reed",
    "firstName": "Nick",
    "lastName": "Reed",
    "number": 2,
    "accentColor": "#b85568",
    "styles": [
      "Black & Grey",
      "Fine Line",
      "Neo Traditional",
      "Traditional"
    ],
    "shortStyles": "Neo Traditional · Fine Line",
    "avatar": "/assets/images/6af470804f500fce748a23dd_6af47060303ecbbe8e8d8233_nick-reed-avatar-v2.avif",
    "portrait": "/assets/images/6af470804f500fce748a23e1_6af47060ee06ef866561a076_nick-reed-profile-v2.avif",
    "portraitAlt": "Nick Reed, tattoo artist at Sonder Tattoo London, in glasses and an oversized white shirt, looking down at his tattooed hands.",
    "cardImage": "/assets/images/6af470804f500fce748a23da_6af47060ee06ef866561a0ac_nick-reed-card-720-v2.avif",
    "cardAlt": "Nick Reed, tattoo artist at Sonder Tattoo London, in glasses and an oversized white shirt, looking down at his tattooed hands.",
    "instagramHandle": "@nickreedtattoo",
    "instagramUrl": "https://www.instagram.com/nickreedtattoo/",
    "aboutParagraphs": [
      "With 13 years in the industry and co-owner of Sonder, Nick works across Neo Traditional, Fine Line and Traditional styles in full colour and black & grey, adapting his approach to suit each individual design."
    ],
    "quote": "“Not many jobs let you work with your friends and truly be yourself, but the best part is taking a client’s idea and bringing it to life with the trust they place in us. That’s something I wouldn’t change for the world.”",
    "layeredSliderImages": [],
    "miniWall": [
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdaf_6ae23e83e3b22c92ee3ca107_upper-arm-chrysanthemum-traditional.avif",
        "alt": "Traditional chrysanthemum tattoo sleeve on an upper arm",
        "title": "Chrysanthemum"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd99_6ae23e7dcdafc9526b685f2d_forearm-eagle-snake-and-moth-traditional.avif",
        "alt": "Traditional eagle, snake and moth tattoo sleeve on an arm",
        "title": "Eagle, Snake & Moth"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cda3_6ae23e7c15b0127961c2236f_elbow-dragon-head-traditional.avif",
        "alt": "Traditional Japanese dragon head tattoo on an elbow",
        "title": "Dragon Head"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cda9_6ae23e7e9191b1e03b49008d_forearm-mermaid-traditional.avif",
        "alt": "Traditional black and grey mermaid tattoo on a forearm",
        "title": "Mermaid"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd93_6ae23e839191b1e03b4902d3_thigh-swallowtail-butterfly-neo-traditional.avif",
        "alt": "Colour swallowtail butterfly tattoo in yellow and black, split across both thighs.",
        "title": "Swallowtail Butterfly"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd7c_6ae23e85df20c1bf9f4a337b_upper-arm-sunglasses-neo-traditional.avif",
        "alt": "Colour tattoo of sunglasses reflecting a sunset, on an upper arm.",
        "title": "Sunglasses"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd9c_6ae23e7b3517de7131feaf72_ankle-sunflower-neo-traditional.avif",
        "alt": "Colour sunflower tattoo on a lower leg above the ankle.",
        "title": "Sunflower"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd8c_6ae23e832f34bef78b2c1b11_thigh-spiked-skull-neo-traditional.avif",
        "alt": "Black and grey skull tattoo surrounded by spiked rays on a thigh.",
        "title": "Spiked Skull"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd72_6ae23e837223cbf905508b9f_upper-arm-chilli-neo-traditional.avif",
        "alt": "Colour red chilli pepper tattoo on an upper arm.",
        "title": "Chilli"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd89_6ae23e802be0ef970e2e5460_forearm-snake-and-dagger-neo-traditional.avif",
        "alt": "Neo traditional colour tattoo of a blue snake coiled around a dagger, on a forearm.",
        "title": "Snake & Dagger"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cd69_6ae23e8037b8a9f1a5e77f01_forearm-skull-and-peonies-neo-traditional.avif",
        "alt": "Colour tattoo of a skull surrounded by pink peonies on a forearm.",
        "title": "Skull & Peonies"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd43_6ae23e7b2f34bef78b2c1892_calf-one-punch-man-neo-traditional.avif",
        "alt": "Colour One Punch Man character tattoo on a lower leg.",
        "title": "One Punch Man"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd49_6ae23e7f000709b825580aca_forearm-olive-branch-neo-traditional.avif",
        "alt": "Black and grey olive branch tattoo along a forearm.",
        "title": "Olive Branch"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd2b_6ae23e7e20a472fd3a2766f3_forearm-mushroom-fine-line.avif",
        "alt": "Fine line outline tattoo of a mushroom on a forearm.",
        "title": "Mushroom"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd46_6ae23e7eb68bcb562b329bc1_forearm-kneeling-woman-fine-line.avif",
        "alt": "Fine line single continuous line tattoo of a kneeling female figure on a forearm.",
        "title": "Kneeling Woman"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd3d_6ae23e802065a71a084ea318_knee-dagger-spider-web-and-clown-neo-traditional.avif",
        "alt": "Colour leg tattoo of a dagger with a Perfect Love Perfect Trust banner above a spider web, a black widow spider and a clown holding a red balloon.",
        "title": "Dagger, Spider Web & Clown"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd4c_6ae23e7f15b0127961c224d4_forearm-rope-neo-traditional.avif",
        "alt": "Colour Japanese style tattoo of rope and red cord wrapping a forearm.",
        "title": "Rope"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd2e_6ae23e7dcecfe429b50f66c1_forearm-dagger-and-initials-neo-traditional.avif",
        "alt": "Black and grey dagger tattoo with a banner of initials on a forearm.",
        "title": "Dagger & Initials"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd4f_6ae23e7fa732c7d3bfe222cc_forearm-mushroom-skull-and-corn-black-and-grey.avif",
        "alt": "Black and grey mushroom capped skull tattoo above a small corn character on a forearm.",
        "title": "Mushroom Skull & Corn"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd19_6ae23e7ecdafc9526b685fa3_forearm-hell-hound-neo-traditional.avif",
        "alt": "Colour tattoo of a snarling hell hound on an inner arm.",
        "title": "Hell Hound"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd1c_6ae23e7d681fcfec7381bdf8_forearm-creation-of-adam-hands-black-and-grey.avif",
        "alt": "Fine line tattoo of the Creation of Adam hands reaching towards each other on an inner arm.",
        "title": "Creation of Adam Hands"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd28_6ae23e83e3b22c92ee3ca0a9_thigh-great-white-shark-neo-traditional.avif",
        "alt": "Colour great white shark tattoo breaching through water on a thigh.",
        "title": "Great White Shark"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd40_6ae23e802be0ef970e2e5476_forearm-tiger-head-neo-traditional.avif",
        "alt": "Colour tiger head tattoo on a forearm.",
        "title": "Tiger Head"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd22_6ae23e7da732c7d3bfe221c1_forearm-crow-neo-traditional.avif",
        "alt": "Black and grey crow tattoo on a forearm within a larger sleeve.",
        "title": "Crow"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd34_6ae23e8015b0127961c225f6_knee-seated-woman-fine-line.avif",
        "alt": "Fine line single line tattoo of a seated female figure on a thigh.",
        "title": "Seated Woman"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd31_6ae23e83854fbeb1ddf01786_thigh-shrunken-head-neo-traditional.avif",
        "alt": "Neo traditional colour tattoo of a shrunken head wearing a red HELLO my name is BOB name badge, on a thigh.",
        "title": "Shrunken Head"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd0b_6ae23e7f30f0ee08ecd332f4_forearm-scissors-and-blue-rose-neo-traditional.avif",
        "alt": "Colour tattoo of scissors and a blue rose on a forearm.",
        "title": "Scissors & Blue Rose"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd39_6ae23e81854fbeb1ddf016e7_shoulder-peony-black-and-grey.avif",
        "alt": "Large black and grey peony tattoo across a shoulder and upper chest.",
        "title": "Peony"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd25_6ae23e7ece33c817551453c7_forearm-moth-black-and-grey.avif",
        "alt": "Black and grey moth tattoo on a forearm.",
        "title": "Moth"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd0e_6ae23e84cecfe429b50f6a3d_upper-arm-feather-black-and-grey.avif",
        "alt": "Black and grey feather tattoo on an upper arm.",
        "title": "Feather"
      },
      {
        "src": "/assets/images/6ae23f0793de134af6b9cd1f_6ae23e822065a71a084ea40d_thigh-activator-bottle-and-stamp-neo-traditional.avif",
        "alt": "Colour Twilight themed thigh tattoo of an Activator bottle beside a Forks Washington postage stamp and spider web.",
        "title": "Activator Bottle & Stamp"
      }
    ],
    "reviews": [
      {
        "reviewer": "Faye F",
        "quote": "“Absolutely obsessed with my new fine line tattoos by Nick. He completely nailed the brief. The lines are so clean, fine and exactly what I envisioned. Nick is such a lovely guy and the studio has a really laid-back, cool vibe. I’d 100% recommend for true fine line work.”",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Evie T",
        "quote": "“Had the most amazing experience with Nick for my fine line tattoo. Such a great atmosphere with Alex there too. I’d recommend this place to anyone for big or small tattoos.”",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Niahn H",
        "quote": "“Honestly the best tattoo experience I’ve ever had. Nick is so understanding, creative, knowledgeable and incredibly skilled. Will definitely be back.”",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Caoimhe M",
        "quote": "\"Can't speak highly enough of the guys at Sonder. I messaged asking whether they could work to my budget and Nick came back with a no-nonsense, can-do attitude. Super friendly throughout, the studio is spotless and the decor beautiful. One lovely touch was that they played my favourite album while I got my first tattoo.\"",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      },
      {
        "reviewer": "Kelly V",
        "quote": "\"Extremely welcoming from the first message to the appointment. The attention to detail from Nick was incredible. Will highly recommend and be back again.\"",
        "photoSrc": "",
        "photoAlt": "",
        "ornamentSrc": "/assets/images/6a42aeff30acb802a33697d6_Sonder_Artwork_24.webp"
      }
    ],
    "nextOrder": [
      "alex-day",
      "nick-reed",
      "sophie-rose-hunter",
      "carl-giddings"
    ]
  },
  {
    "slug": "sophie-rose-hunter",
    "name": "Sophie Rose Hunter",
    "firstName": "Sophie",
    "lastName": "Rose Hunter",
    "number": 3,
    "accentColor": "#7a5230",
    "styles": [
      "Traditional",
      "Black & Grey",
      "Neo Traditional",
      "Illustrative"
    ],
    "shortStyles": "Illustrative · Traditional",
    "avatar": "/assets/images/6af470e847b545a34e6b929d_6af470c79c999998355df31a_sophie-rose-hunter-avatar-v2.avif",
    "portrait": "/assets/images/6af470e847b545a34e6b929a_6af470c7202df1510a93fa1b_sophie-hunter-profile-v2.avif",
    "portraitAlt": "Sophie Rose Hunter, tattoo artist at Sonder Tattoo London, in a black scoop-neck top showing her snake, rose and scorpion neck and chest tattoos.",
    "cardImage": "/assets/images/6af470e847b545a34e6b9297_6af470c7f9e140c7f9fb7c9d_sophie-hunter-card-720-v2.avif",
    "cardAlt": "Sophie Rose Hunter, tattoo artist at Sonder Tattoo London, in a black scoop-neck top showing her snake, rose and scorpion neck and chest tattoos.",
    "instagramHandle": "@sophierosehunter",
    "instagramUrl": "https://www.instagram.com/sophierosehunter/",
    "aboutParagraphs": [
      "Sophie specialises in illustrative black & grey tattooing, shaped by Chicano and Traditional influences and over a decade in the industry, from Sang Bleu to Frith St, Seven Doors and The Blue Tattoo."
    ],
    "quote": "“Bold influences and illustrative detail, rooted in a deep appreciation for the art form.”",
    "layeredSliderImages": [],
    "miniWall": [
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce53_6ae23e7d12281d808d67d95f_forearm-bird-neo-traditional.avif",
        "alt": "Black and grey neo traditional bird with long tail feathers and leaves on a forearm, by Sophie Rose Hunter",
        "title": "Bird"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce4e_6ae23e7ecdafc9526b685f88_forearm-gnome-wizard-traditional.avif",
        "alt": "Black and grey traditional gnome wizard on a mushroom tattoo on a forearm, by Sophie Rose Hunter",
        "title": "Gnome Wizard"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce47_6ae23e8037b8a9f1a5e77f22_forearm-skull-traditional.avif",
        "alt": "Black and grey traditional skull with long hair and headband tattoo on a forearm, by Sophie Rose Hunter",
        "title": "Skull"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce42_6ae23e7f15b0127961c224fd_forearm-rose-traditional.avif",
        "alt": "Black and grey traditional rose tattoo on a forearm, by Sophie Rose Hunter",
        "title": "Rose"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce3e_6ae23e819191b1e03b4901a1_ribs-pin-up-traditional.avif",
        "alt": "Black and grey traditional pin-up woman tattoo on the side, by Sophie Rose Hunter",
        "title": "Pin-up"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce3b_6ae23e819191b1e03b4901b7_ribs-snake-traditional.avif",
        "alt": "Black and grey traditional snake tattoo winding down the side of the torso, by Sophie Rose Hunter",
        "title": "Snake"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce29_6ae23e7cb3e104e5e7d97767_chest-sacred-heart-and-daggers-traditional.avif",
        "alt": "Black and grey traditional sacred heart pierced by daggers tattoo on a chest, by Sophie Rose Hunter",
        "title": "Sacred Heart & Daggers"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce2f_6ae23e842f34bef78b2c1b74_upper-arm-coiled-snake-traditional.avif",
        "alt": "Black and grey traditional coiled snake tattoo wrapping an upper arm and shoulder, by Sophie Rose Hunter",
        "title": "Coiled Snake"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce2c_6ae23e802065a71a084ea2e8_forearm-tiger-traditional.avif",
        "alt": "Black and grey traditional crawling tiger tattoo on a forearm, by Sophie Rose Hunter",
        "title": "Tiger"
      }
    ],
    "reviews": [],
    "nextOrder": [
      "alex-day",
      "nick-reed",
      "sophie-rose-hunter",
      "carl-giddings"
    ]
  },
  {
    "slug": "carl-giddings",
    "name": "Carl Giddings",
    "firstName": "Carl",
    "lastName": "Giddings",
    "number": 4,
    "accentColor": "#3b4a6b",
    "styles": [
      "Japanese",
      "Neo Traditional",
      "Black & Grey",
      "Ornamental",
      "Fine Line"
    ],
    "shortStyles": "Japanese · Neo Traditional",
    "avatar": "/assets/images/6ae4db081ac6253bdefbf551_6ae4dadfa0a5181186a9abd0_carl-giddings-avatar.avif",
    "portrait": "/assets/images/6aea4e29a3af5abd98027c64_6aea4e06880061bc40c00a76_carl-giddings-profile.avif",
    "portraitAlt": "Carl Giddings, Japanese and black and grey tattoo artist at Sonder Tattoo London",
    "cardImage": "/assets/images/6af35461792ecd4e47ce8706_6af3543054cfb6ab472b5b66_carl-giddings-card-720.avif",
    "cardAlt": "Carl Giddings, Japanese and black and grey tattoo artist at Sonder Tattoo London",
    "instagramHandle": "@not3bad_tattoos",
    "instagramUrl": "https://www.instagram.com/not3bad_tattoos/",
    "aboutParagraphs": [
      "Carl specialises in Japanese tattoos, blending its rich culture and storytelling with contemporary technique to create soft, elegant pieces in colour and black & grey."
    ],
    "quote": "“I’ve always viewed tattooing as its own art form, creating designs that adorn and decorate the body.”",
    "layeredSliderImages": [],
    "miniWall": [
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce1a_6ae23e85cdafc9526b686309_upper-arm-sun-and-moon-fine-line.avif",
        "alt": "Fine line black and grey sun and moon figure tattoo on an upper arm, by Carl Giddings",
        "title": "Sun & Moon"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce0c_6ae23e84cdafc9526b686257_upper-arm-flower-fine-line.avif",
        "alt": "Fine line flower stem tattoo with purple petals on the back of an upper arm, by Carl Giddings",
        "title": "Flower"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce09_6ae23e8412281d808d67dc06_upper-arm-lotus-fine-line.avif",
        "alt": "Fine line lotus flower tattoo with a red seal on an upper arm, by Carl Giddings",
        "title": "Lotus"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce05_6ae23e7dce33c81755145343_forearm-dagger-ornamental.avif",
        "alt": "Symmetrical black ornamental dagger tattoo on a forearm, by Carl Giddings",
        "title": "Dagger"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9cdfd_6ae23e7ecdafc9526b685f5d_forearm-flowing-lines-ornamental.avif",
        "alt": "Black ornamental flowing line tattoo on a forearm, by Carl Giddings",
        "title": "Flowing Lines"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9cded_6ae23e7c55f4cdb0c02787cd_elbow-animal-skull-black-and-grey.avif",
        "alt": "Black and grey realism animal skull with open jaws tattoo on an elbow, by Carl Giddings",
        "title": "Animal Skull"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9ce00_6ae23e840df158b6560ad154_upper-arm-dobermans-black-and-grey.avif",
        "alt": "Black and grey realism tattoo of two Doberman heads on an upper arm, by Carl Giddings",
        "title": "Dobermans"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9cdf8_6ae23e85cdafc9526b6862db_upper-arm-shark-black-and-grey.avif",
        "alt": "Black and grey realism great white shark tattoo on an upper arm, by Carl Giddings",
        "title": "Shark"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9cdf5_6ae23e7b6179b1145c36268a_calf-cat-neo-traditional.avif",
        "alt": "Black and grey neo traditional cat face tattoo on a lower leg, by Carl Giddings",
        "title": "Cat"
      },
      {
        "src": "/assets/images/6ae23f0993de134af6b9cdf0_6ae23e85cdafc9526b6862b9_upper-arm-shark-and-waves-neo-traditional.avif",
        "alt": "Neo traditional shark with blue waves tattoo on an upper arm, by Carl Giddings",
        "title": "Shark & Waves"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cde8_6ae23e7b2be0ef970e2e5230_back-peony-and-butterfly-neo-traditional.avif",
        "alt": "Neo traditional peony and butterfly tattoo down the upper back, by Carl Giddings",
        "title": "Peony & Butterfly"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cde0_6ae23e7eb68bcb562b329bab_forearm-katana-and-cherry-blossom-japanese.avif",
        "alt": "Hand gripping a katana with cherry blossoms tattoo on a forearm, by Carl Giddings",
        "title": "Katana & Cherry Blossom"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cddc_6ae23e8415b0127961c2278b_upper-arm-dragon-face-japanese.avif",
        "alt": "Black and grey Japanese dragon face tattoo on an upper arm, by Carl Giddings",
        "title": "Dragon Face"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdcd_6ae23e81cecfe429b50f6934_shin-heikegani-crab-japanese.avif",
        "alt": "Black and grey Japanese Heikegani samurai crab tattoo on a lower leg, by Carl Giddings",
        "title": "Heikegani Crab"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdbc_6ae23e84cdafc9526b68626f_upper-arm-geisha-and-spider-web-japanese.avif",
        "alt": "Fine line geisha with spider web tattoo on an upper arm, by Carl Giddings",
        "title": "Geisha & Spider Web"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdb5_6ae23e8212281d808d67dbb2_thigh-dragon-head-japanese.avif",
        "alt": "Japanese dragon head tattoo with red tongue on a thigh, by Carl Giddings",
        "title": "Dragon Head"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdac_6ae23e8412281d808d67dbf0_upper-arm-kitsune-mask-japanese.avif",
        "alt": "Japanese kitsune fox mask tattoo with tasselled cord on an upper arm, by Carl Giddings",
        "title": "Kitsune Mask"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdb2_6ae23e816182bb04cc23f659_ribs-samurai-japanese.avif",
        "alt": "Black and grey Japanese samurai with katana tattoo on the ribs, by Carl Giddings",
        "title": "Samurai"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cdbf_6ae23e832065a71a084ea457_thigh-hannya-mask-japanese.avif",
        "alt": "Black and grey Japanese Hannya mask tattoo on a thigh, by Carl Giddings",
        "title": "Hannya Mask"
      },
      {
        "src": "/assets/images/6ae23f0893de134af6b9cda0_6ae23e7b6179b1145c3626a0_calf-koi-and-peony-japanese.avif",
        "alt": "Japanese koi tattoo with peony and waves in blue and red on a calf, by Carl Giddings",
        "title": "Koi & Peony"
      }
    ],
    "reviews": [],
    "nextOrder": [
      "alex-day",
      "nick-reed",
      "sophie-rose-hunter",
      "carl-giddings"
    ]
  }
];

export const ARTISTS_BY_SLUG: Record<string, Artist> = Object.fromEntries(ARTISTS.map((a) => [a.slug, a]));
