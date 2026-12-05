/* Base room-by-room narrative. branches.js configures Grandma, the attic exit, and rescue paths. */
const SURVIVAL = {
  "chapters": [
    "The Three Knocks",
    "The Darkness",
    "The Rising Water",
    "The Flood",
    "The Silence",
    "The Legend"
  ],
  "ui": {
    "icons": {
      "rooms": "icons/explore_rooms.png",
      "talk": "icons/speech_bubble.png",
      "flashlight": "icons/flashlight.png",
      "batteries": "icons/batteries.png",
      "radio": "icons/emergency_radio.png",
      "firstaid": "icons/first_aid_kit.png",
      "upstairs": "icons/upstairs.png",
      "evacuate": "icons/uphill_path.png",
      "listen": "icons/listen_to_storm.png"
    }
  },
  "items": {
    "flashlight": {
      "name": "Flashlight"
    },
    "batteries": {
      "name": "Batteries"
    },
    "radio": {
      "name": "Radio"
    },
    "stuffed": {
      "name": "Stuffed animal"
    },
    "photograph": {
      "name": "Grandma’s photograph"
    },
    "firstaid": {
      "name": "First aid kit"
    }
  },
  "locations": {
    "living": {
      "name": "Living room"
    },
    "kitchen": {
      "name": "Kitchen",
      "background": "kitchen.png"
    },
    "bedroom": {
      "name": "Bedroom",
      "background": "bedroom.png"
    },
    "attic": {
      "name": "Attic",
      "background": "attic.png"
    },
    "upstairs": {
      "name": "Upstairs"
    },
    "hill": {
      "name": "Higher ground"
    },
    "shelter": {
      "name": "Community shelter"
    }
  },
  "scenes": {
    "blackout": {
      "location": "living",
      "chapter": 2,
      "beats": [
        {
          "text": "The television goes silent. Dad checks the power switch, then looks out into the rain."
        },
        {
          "speaker": "Dad",
          "text": "The power lines must be down."
        },
        {
          "speaker": "Mom",
          "text": "Lily, come here a moment."
        },
        {
          "text": "Grandma watches the window without speaking."
        }
      ],
      "choices": [
        {
          "id": "mom",
          "label": "Talk to Mom",
          "next": "momTask",
          "character": "Mom"
        },
        {
          "id": "dad",
          "label": "Talk to Dad",
          "next": "dadEarly",
          "character": "Dad",
          "once": true
        },
        {
          "id": "grandma",
          "label": "Talk to Grandma",
          "next": "grandmaEarly",
          "character": "Grandma",
          "once": true
        }
      ]
    },
    "momTask": {
      "effects": [
        {
          "set": "decisions.momTask",
          "value": true
        }
      ],
      "beats": [
        {
          "speaker": "Mom",
          "text": "Could you find the flashlight in the kitchen, sweetheart? It should be in a drawer."
        }
      ],
      "next": "familyHub"
    },
    "familyHub": {
      "location": "living",
      "beats": [
        {
          "speaker": "Mom",
          "text": "I’ll be here with Grandma."
        }
      ],
      "choices": [
        {
          "id": "kitchen",
          "label": "Go to the kitchen",
          "next": "kitchen",
          "icon": "rooms"
        },
        {
          "id": "dad",
          "label": "Talk to Dad",
          "next": "dadEarly",
          "character": "Dad",
          "require": {
            "decisions.talkedDad": {
              "ne": true
            }
          }
        },
        {
          "id": "grandma",
          "label": "Talk to Grandma",
          "next": "grandmaEarly",
          "character": "Grandma",
          "require": {
            "decisions.talkedGrandma": {
              "ne": true
            }
          }
        }
      ]
    },
    "kitchen": {
      "location": "kitchen",
      "beats": [
        {
          "text": "The refrigerator is no longer humming. Rain taps against the kitchen window."
        },
        {
          "speaker": "Lily",
          "text": "I think Mom keeps it over here."
        }
      ],
      "choices": [
        {
          "id": "drawer",
          "label": "Search the drawer",
          "next": "drawer",
          "icon": "flashlight"
        },
        {
          "id": "skip",
          "label": "Leave the supplies for now",
          "next": "dog"
        }
      ]
    },
    "drawer": {
      "beats": [
        {
          "text": "Inside the drawer: a flashlight and two spare batteries. Lily turns them over in her hands."
        }
      ],
      "next": "supplies"
    },
    "supplies": {
      "location": "kitchen",
      "beats": [
        {
          "speaker": "Lily",
          "text": "What should I bring?"
        }
      ],
      "choices": [
        {
          "id": "flashlight",
          "label": "Flashlight",
          "next": "inspectFlashlight",
          "icon": "flashlight",
          "physical": true,
          "require": {
            "decisions.tookFlashlight": {
              "ne": true
            }
          }
        },
        {
          "id": "batteries",
          "label": "Batteries",
          "next": "inspectBatteries",
          "icon": "batteries",
          "physical": true,
          "require": {
            "decisions.tookBatteries": {
              "ne": true
            }
          }
        },
        {
          "id": "next",
          "label": "Look on the next shelf",
          "next": "tools"
        }
      ]
    },
    "inspectFlashlight": {
      "beats": [
        {
          "text": "The flashlight glows weakly when Lily tests it. The beam flickers as she taps the case."
        }
      ],
      "choices": [
        {
          "id": "take",
          "label": "Take it",
          "next": "supplies",
          "icon": "flashlight",
          "give": "flashlight",
          "effects": [
            {
              "set": "decisions.tookFlashlight",
              "value": true
            },
            {
              "set": "equipment.flashlightWorking",
              "value": true
            }
          ]
        },
        {
          "id": "leave",
          "label": "Leave it here",
          "next": "supplies"
        }
      ]
    },
    "inspectBatteries": {
      "beats": [
        {
          "text": "Two fresh batteries. They fit the flashlight’s compartment."
        },
        {
          "speaker": "Lily",
          "text": "The ones in the flashlight sound loose. Maybe I should change them."
        }
      ],
      "choices": [
        {
          "id": "take",
          "label": "Take it",
          "next": "supplies",
          "icon": "batteries",
          "give": "batteries",
          "effects": [
            {
              "set": "decisions.tookBatteries",
              "value": true
            }
          ]
        },
        {
          "id": "leave",
          "label": "Leave it here",
          "next": "supplies"
        }
      ]
    },
    "tools": {
      "beats": [
        {
          "text": "On the shelf beside the drawer, there’s a small radio and a first aid kit."
        }
      ],
      "choices": [
        {
          "id": "radio",
          "label": "Radio",
          "next": "inspectRadio",
          "icon": "radio",
          "physical": true,
          "require": {
            "decisions.tookRadio": {
              "ne": true
            }
          }
        },
        {
          "id": "firstaid",
          "label": "First aid kit",
          "next": "inspectFirstaid",
          "icon": "firstaid",
          "physical": true,
          "require": {
            "decisions.tookFirstaid": {
              "ne": true
            }
          }
        },
        {
          "id": "done",
          "label": "Finish looking",
          "next": "dog"
        }
      ]
    },
    "inspectRadio": {
      "beats": [
        {
          "text": "A small radio with a telescoping antenna. Its power light still glows faintly."
        }
      ],
      "choices": [
        {
          "id": "take",
          "label": "Take it",
          "next": "tools",
          "icon": "radio",
          "give": "radio",
          "effects": [
            {
              "set": "decisions.tookRadio",
              "value": true
            }
          ]
        },
        {
          "id": "leave",
          "label": "Leave it here",
          "next": "tools"
        }
      ]
    },
    "inspectFirstaid": {
      "beats": [
        {
          "text": "A red first aid kit. The latch is stiff, but the contents are dry."
        }
      ],
      "choices": [
        {
          "id": "take",
          "label": "Take it",
          "next": "tools",
          "icon": "firstaid",
          "give": "firstaid",
          "effects": [
            {
              "set": "decisions.tookFirstaid",
              "value": true
            }
          ]
        },
        {
          "id": "leave",
          "label": "Leave it here",
          "next": "tools"
        }
      ]
    },
    "dog": {
      "effects": [
        {
          "set": "pets.dog.seen",
          "value": true
        }
      ],
      "beats": [
        {
          "text": "A small whimper comes from beneath the kitchen table.",
          "effect": "whimper",
          "petCue": "dog"
        },
        {
          "speaker": "Lily",
          "text": "Hello?"
        },
        {
          "text": "Something moves under the chair."
        },
        {
          "speaker": "Lily",
          "text": "There you are! Why are you hiding?"
        },
        {
          "text": "The dog trembles and presses himself against the chair."
        },
        {
          "speaker": "Lily",
          "text": "He won’t come out on his own. I’d have to stay here with him for a while."
        }
      ],
      "choices": [
        {
          "id": "comfort",
          "label": "Comfort him",
          "pet": "dog",
          "effects": [
            {
              "set": "pets.dog.following",
              "value": true
            }
          ],
          "beats": [
            {
              "speaker": "Lily",
              "text": "Come on. You can stay with me."
            },
            {
              "text": "Lily sits beside the table through another roll of thunder. Little by little, the dog inches toward her hand. By the time he follows, rain is drumming harder against the glass."
            }
          ],
          "next": "kitchenWindow",
          "costKey": "dogRescueCost",
          "risk": "Stay with him until he follows. Other preparations will have to wait."
        },
        {
          "id": "leaveDog",
          "label": "Leave him alone",
          "beats": [
            {
              "text": "The dog retreats farther beneath the table."
            }
          ],
          "next": "kitchenWindow"
        }
      ]
    },
    "kitchenWindow": {
      "beats": [
        {
          "text": "Before Lily leaves, a thin stream of water catches the light outside the kitchen window."
        }
      ],
      "choices": [
        {
          "id": "look",
          "label": "Look through the window",
          "next": "yard",
          "cost": 1
        },
        {
          "id": "return",
          "label": "Go back to Mom",
          "next": "return",
          "icon": "rooms"
        }
      ]
    },
    "yard": {
      "effects": [
        {
          "add": "knowledge",
          "value": "yard"
        }
      ],
      "beats": [
        {
          "text": "Water runs across the yard where the grass was visible before."
        },
        {
          "speaker": "Lily",
          "text": "That wasn’t like that earlier."
        }
      ],
      "next": "return"
    },
    "return": {
      "location": "living",
      "beats": [
        {
          "when": {
            "inventory": {
              "includes": "flashlight",
              "invert": true
            }
          },
          "speaker": "Mom",
          "text": "Whatever you found is enough. Come here, sweetheart."
        },
        {
          "when": {
            "inventory": {
              "includes": "flashlight"
            }
          },
          "speaker": "Lily",
          "text": "Mom! I found the flashlight!"
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            }
          },
          "speaker": "Mom",
          "text": "Oh, there you are. We were wondering where the dog had gone."
        },
        {
          "when": {
            "inventory": {
              "includes": "radio"
            }
          },
          "speaker": "Mom",
          "text": "You found the radio, too. Leave it switched on."
        }
      ],
      "next": "catQuestion"
    },
    "catQuestion": {
      "location": "living",
      "beats": [
        {
          "text": "A loud crack comes from somewhere outside."
        },
        {
          "speaker": "Lily",
          "text": "What was that?"
        },
        {
          "speaker": "Dad",
          "text": "Probably a tree."
        },
        {
          "speaker": "Lily",
          "text": "Wait. Where’s the cat?"
        },
        {
          "speaker": "Mom",
          "text": "Have you checked your bedroom? She usually hides under your bed when it thunders."
        },
        {
          "speaker": "Mom",
          "text": "Getting her into the carrier could take a while. If you go, leave the other things in your room."
        }
      ],
      "choices": [
        {
          "id": "findCat",
          "label": "Go find the cat",
          "icon": "rooms",
          "next": "bedroomEntry"
        },
        {
          "id": "stay",
          "label": "Stay with the family",
          "next": "river"
        }
      ]
    },
    "bedroomEntry": {
      "location": "bedroom",
      "redirect": [
        {
          "when": {
            "inventory": {
              "includes": "flashlight"
            }
          },
          "next": "flashlightFails"
        }
      ],
      "beats": [
        {
          "text": "Your bedroom looks different in the dark. Something scratches under the bed."
        }
      ],
      "next": "darkSearch"
    },
    "darkSearch": {
      "beats": [
        {
          "speaker": "Lily",
          "text": "I can’t see under there."
        },
        {
          "speaker": "Mom",
          "text": "My phone is almost flat. If we use its light, we might not be able to call anyone later."
        },
        {
          "text": "Searching by touch will take longer. Lily can hear water rattling in the gutter."
        }
      ],
      "choices": [
        {
          "id": "search",
          "label": "Search in the dark",
          "next": "slowSearch",
          "cost": 2,
          "effects": [
            {
              "set": "decisions.darkSearch",
              "value": true
            }
          ],
          "costKey": "darkSearchCost",
          "risk": "Slow search. The storm keeps rising."
        },
        {
          "id": "mom",
          "label": "Ask Mom for help",
          "next": "momLight",
          "icon": "talk",
          "risk": "Uses the phone’s remaining charge."
        }
      ]
    },
    "bedroom": {
      "location": "bedroom",
      "effects": [
        {
          "set": "pets.cat.seen",
          "value": true
        }
      ],
      "beats": [
        {
          "when": {
            "equipment.flashlightWorking": {
              "eq": true
            },
            "inventory": {
              "includes": "flashlight"
            }
          },
          "text": "The flashlight reaches beneath the bed. Two eyes catch the beam."
        },
        {
          "text": "A small scratching sound comes from underneath the bed.",
          "effect": "scratch",
          "petCue": "cat"
        },
        {
          "speaker": "Lily",
          "text": "Kitty?"
        },
        {
          "speaker": "Lily",
          "text": "Come here!"
        },
        {
          "text": "The cat backs away."
        }
      ],
      "choices": [
        {
          "id": "coax",
          "effects": [
            {
              "set": "pets.cat.comforted",
              "value": true
            }
          ],
          "label": "Try to coax her out",
          "pet": "cat",
          "next": "carrier",
          "costKey": "catRescueCost",
          "risk": "She needs time to come out. The water keeps rising while you wait."
        },
        {
          "id": "help",
          "label": "Get Mom to help",
          "icon": "talk",
          "effects": [
            {
              "set": "pets.cat.secured",
              "value": true
            },
            {
              "set": "decisions.momHelpCat",
              "value": true
            }
          ],
          "beats": [
            {
              "speaker": "Mom",
              "text": "Poor thing. She’s terrified."
            },
            {
              "text": "Mom kneels beside Lily. They wait through the thunder until the cat edges close enough for the carrier. Outside, the rain has grown louder."
            }
          ],
          "next": "stuffed",
          "costKey": "catRescueCost",
          "risk": "She needs time to come out. The water keeps rising while you wait."
        },
        {
          "id": "leaveCat",
          "label": "Leave her for now",
          "next": "stuffed"
        }
      ]
    },
    "carrier": {
      "beats": [
        {
          "speaker": "Lily",
          "text": "It’s okay. It’s just me."
        },
        {
          "text": "Lily waits through several rolls of thunder. At last, the cat slowly comes forward. Water is spilling from the gutter now."
        },
        {
          "speaker": "Lily",
          "text": "I need something to carry you in."
        },
        {
          "text": "There’s a pet carrier beside the dresser."
        }
      ],
      "choices": [
        {
          "id": "secure",
          "label": "Use the carrier",
          "object": "carrier",
          "effects": [
            {
              "set": "pets.cat.secured",
              "value": true
            }
          ],
          "next": "stuffed",
          "beats": [
            {
              "text": "Lily settles the cat inside and fastens the carrier. Mom can carry it; it takes no space in Lily’s bag."
            }
          ]
        },
        {
          "id": "skip",
          "effects": [
            {
              "set": "pets.cat.comforted",
              "value": false
            }
          ],
          "label": "Leave her for now",
          "next": "stuffed"
        }
      ]
    },
    "stuffed": {
      "beats": [
        {
          "text": "Before leaving, Lily notices her stuffed animal beside the bed."
        },
        {
          "speaker": "Lily",
          "text": "Grandma gave me that."
        }
      ],
      "choices": [
        {
          "id": "takeStuffed",
          "label": "Take the stuffed animal",
          "object": "stuffed",
          "give": "stuffed",
          "cost": 1,
          "next": "bridge"
        },
        {
          "id": "leaveStuffed",
          "label": "Leave it behind",
          "next": "bridge"
        }
      ]
    },
    "bridge": {
      "effects": [
        {
          "add": "knowledge",
          "value": "bridge"
        }
      ],
      "beats": [
        {
          "text": "Lightning briefly illuminates the bedroom.",
          "effect": "blackout"
        },
        {
          "speaker": "Lily",
          "text": "Huh?"
        },
        {
          "text": "The little bridge outside is gone."
        },
        {
          "speaker": "Lily",
          "text": "Dad!"
        }
      ],
      "next": "river"
    },
    "river": {
      "location": "living",
      "chapter": 3,
      "beats": [
        {
          "when": {
            "knowledge": {
              "includes": "yard"
            }
          },
          "speaker": "Lily",
          "text": "Dad, water was running across the whole yard when I looked through the kitchen window."
        },
        {
          "when": {
            "knowledge": {
              "includes": "bridge"
            }
          },
          "speaker": "Lily",
          "text": "Daddy, I can’t see the bridge anymore!"
        },
        {
          "when": {
            "knowledge": {
              "includes": "bridge"
            }
          },
          "speaker": "Dad",
          "text": "What do you mean?"
        },
        {
          "when": {
            "knowledge": {
              "includes": "bridge"
            }
          },
          "speaker": "Lily",
          "text": "It’s gone. There’s just water."
        },
        {
          "when": {
            "knowledge": {
              "includes": "bridge",
              "invert": true
            }
          },
          "speaker": "Dad",
          "text": "The little bridge is gone. I can’t see anything but water out there."
        },
        {
          "text": "Dad walks toward the window."
        },
        {
          "speaker": "Mom",
          "text": "How high is it?"
        },
        {
          "text": "Dad doesn’t answer immediately."
        },
        {
          "speaker": "Grandma",
          "text": "Surely it hasn’t reached the yard."
        },
        {
          "speaker": "Dad",
          "text": "It has."
        },
        {
          "text": "Grandma slowly rises from her chair."
        },
        {
          "speaker": "Grandma",
          "text": "That can’t be right."
        },
        {
          "when": {
            "knowledge": {
              "includes": "oldFloods"
            }
          },
          "speaker": "Lily",
          "text": "But you said it never came this far."
        },
        {
          "speaker": "Grandma",
          "text": "It never has."
        },
        {
          "speaker": "Grandma",
          "text": "The bridge went in that old flood, too. But the water stopped far below our house."
        },
        {
          "speaker": "Lily",
          "text": "How do you know?"
        },
        {
          "speaker": "Grandma",
          "text": "There’s a photograph in the attic trunk. My parents used to say the creek made strange sounds before a flood. I thought it was only a story."
        }
      ],
      "next": "warningGate"
    },
    "warningGate": {
      "redirect": [
        {
          "when": {
            "inventory": {
              "includes": "radio"
            }
          },
          "next": "radioWarning"
        }
      ],
      "next": "photoOffer"
    },
    "photoOffer": {
      "location": "living",
      "redirect": [],
      "beats": [
        {
          "speaker": "Grandma",
          "text": "The photograph is still in that old trunk, if you want to look. Or you can stay down here and help your mom."
        }
      ],
      "choices": [
        {
          "id": "photo",
          "label": "Look for the photograph",
          "icon": "upstairs",
          "cost": 1,
          "next": "attic"
        },
        {
          "id": "stay",
          "label": "Stay with the family",
          "next": "phoneWarning"
        }
      ],
      "gate": {
        "threshold": "atticCloses",
        "next": "phoneWarning"
      },
      "effects": [
        {
          "add": "knowledge",
          "value": "familyHistory"
        }
      ]
    },
    "phoneWarning": {
      "location": "living",
      "chapter": 3,
      "advanceStorm": "phoneWarningDelay",
      "effects": [
        {
          "set": "decisions.danger",
          "value": true
        },
        {
          "set": "decisions.warningReceived",
          "value": true
        },
        {
          "set": "decisions.warningSource",
          "value": "phone"
        },
        {
          "set": "decisions.earlyWarning",
          "value": false
        }
      ],
      "beats": [
        {
          "text": "Another stretch of rain passes while the family prepares. At last, Mom’s phone sounds an emergency alert."
        },
        {
          "text": "FLASH FLOOD EMERGENCY. Seek higher ground immediately. Do not travel through flooded areas.",
          "alert": true
        },
        {
          "speaker": "Dad",
          "text": "We need to go. I’ll check the uphill path from the landing."
        },
        {
          "speaker": "Grandma",
          "text": "My ankle’s giving out. I can walk, but not quickly up that hill."
        },
        {
          "speaker": "Mom",
          "text": "We can help her climb, or keep her here and call for a rescue. Neither is certain.",
          "when": {
            "equipment.phoneReserve": {
              "eq": true
            }
          }
        },
        {
          "when": {
            "equipment.phoneReserve": {
              "eq": false
            }
          },
          "speaker": "Mom",
          "text": "We can help her climb, or move upstairs and signal for help. The phone is dead, so we can’t call."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave with the family now",
          "next": "escape",
          "icon": "evacuate",
          "require": {
            "routes.uphill": {
              "eq": "dry"
            }
          },
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ]
        },
        {
          "id": "check",
          "label": "Stay beside Dad as he checks",
          "next": "knocks",
          "icon": "talk"
        }
      ],
      "redirect": [
        {
          "when": {
            "equipment.phoneReserve": {
              "eq": false
            }
          },
          "next": "noPhoneWarning"
        }
      ]
    },
    "noPhoneWarning": {
      "location": "living",
      "chapter": 3,
      "effects": [
        {
          "set": "decisions.danger",
          "value": true
        },
        {
          "set": "decisions.warningReceived",
          "value": false
        },
        {
          "set": "decisions.warningSource",
          "value": "environment"
        },
        {
          "set": "decisions.earlyWarning",
          "value": false
        }
      ],
      "beats": [
        {
          "text": "Another stretch of rain passes while the family prepares. Mom’s phone stays dark. There is no alert to hear."
        },
        {
          "speaker": "Dad",
          "text": "Water’s reached the porch steps. We need to move now. I’ll check the uphill path from the landing."
        },
        {
          "speaker": "Grandma",
          "text": "My ankle’s giving out. I can walk, but not quickly up that hill."
        },
        {
          "speaker": "Mom",
          "text": "The phone is dead. If we can’t get out, we’ll have to signal for help from upstairs."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave with the family now",
          "next": "escape",
          "icon": "evacuate",
          "require": {
            "routes.uphill": {
              "eq": "dry"
            }
          },
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ]
        },
        {
          "id": "check",
          "label": "Stay beside Dad as he checks",
          "next": "knocks",
          "icon": "talk"
        }
      ]
    },
    "escape": {
      "location": "hill",
      "chapter": 4,
      "beats": [
        {
          "text": "The family follows the dry uphill path behind the house. Nobody enters floodwater."
        },
        {
          "when": {
            "inventory": {
              "includes": "flashlight"
            },
            "equipment.flashlightWorking": {
              "eq": true
            }
          },
          "text": "Lily’s flashlight shows the roots and loose stones ahead."
        },
        {
          "when": {
            "equipment.flashlightWorking": {
              "ne": true
            },
            "equipment.phoneReserve": {
              "eq": true
            }
          },
          "text": "Mom lights the next few steps with her phone. Dad guides Grandma slowly along the dry path."
        },
        {
          "when": {
            "equipment.flashlightWorking": {
              "ne": true
            },
            "equipment.phoneReserve": {
              "eq": false
            }
          },
          "text": "There is no working light to carry. Dad keeps everyone close and guides them slowly along the dry path, watching each step."
        },
        {
          "speaker": "Mom",
          "text": "Keep holding my hand."
        },
        {
          "when": {
            "decisions.bracedGrandma": {
              "eq": true
            }
          },
          "text": "The supporting wrap holds Grandma’s ankle steady. Dad helps her past the loose stones without a fall."
        },
        {
          "when": {
            "decisions.bracedGrandma": {
              "ne": true
            }
          },
          "text": "Grandma’s ankle gives way on a loose stone. Dad catches her, but she scrapes her hand against the path."
        }
      ],
      "effects": [
        {
          "set": "decisions.evacuated",
          "value": true
        }
      ],
      "next": "escapeCondition"
    },
    "injury": {
      "beats": [
        {
          "speaker": "Grandma",
          "text": "Just a scrape. I can keep going."
        }
      ],
      "choices": [
        {
          "id": "aid",
          "label": "Use the first aid kit",
          "next": "treated",
          "icon": "firstaid",
          "require": {
            "inventory": {
              "includes": "firstaid"
            }
          },
          "effects": [
            {
              "set": "decisions.treated",
              "value": true
            }
          ]
        },
        {
          "id": "help",
          "label": "Help Grandma keep moving",
          "next": "hillArrival"
        }
      ],
      "effects": [
        {
          "set": "decisions.injury",
          "value": true
        }
      ]
    },
    "treated": {
      "beats": [
        {
          "text": "At a dry resting place, Lily opens the kit. Mom covers Grandma’s scraped palm with a clean dressing."
        },
        {
          "speaker": "Grandma",
          "text": "Thank you, sweetheart."
        }
      ],
      "next": "hillArrival"
    },
    "hillArrival": {
      "beats": [
        {
          "when": {
            "decisions.treated": {
              "ne": true
            },
            "decisions.injury": {
              "eq": true
            }
          },
          "text": "Dad supports Grandma until they can get her hand checked at the shelter."
        },
        {
          "text": "Eventually, you reach higher ground. You turn around. The yard is unrecognizable. The front porch has vanished beneath the water."
        },
        {
          "speaker": "Lily",
          "text": "When are we going home?"
        },
        {
          "text": "Nobody answers."
        }
      ],
      "choices": [
        {
          "id": "together",
          "label": "Stay close to your family",
          "next": "outcome"
        }
      ]
    },
    "outcome": {
      "location": "shelter",
      "chapter": 5,
      "beats": [
        {
          "text": "At the community shelter, the rain finally falls quiet. Their home is uninhabitable. Neighbors trade blankets and news of roads washed away."
        },
        {
          "when": {
            "decisions.familyLoss": {
              "eq": true
            }
          },
          "text": "At the shelter, a rescuer tells Mom that Grandma died in the collapse. Lily hears the words, then waits for someone to say them differently. Nobody does."
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            },
            "pets.cat.secured": {
              "eq": true
            },
            "decisions.familyLoss": {
              "ne": true
            }
          },
          "text": "The dog presses himself against your legs. You hear a small meow from inside the carrier. You count everyone. Nobody is missing.",
          "effect": "meow",
          "petCue": "cat"
        },
        {
          "when": {
            "pets.dog.following": {
              "ne": true
            }
          },
          "speaker": "Lily",
          "text": "Do you think the dog is still waiting for us?"
        },
        {
          "when": {
            "pets.cat.secured": {
              "ne": true
            }
          },
          "speaker": "Lily",
          "text": "Do you think the cat is still waiting for us?"
        },
        {
          "when": {
            "pets.dog.following": {
              "ne": true
            }
          },
          "speaker": "Mom",
          "text": "I hope he’s somewhere safe."
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            },
            "pets.cat.secured": {
              "ne": true
            }
          },
          "speaker": "Mom",
          "text": "I hope she’s somewhere safe."
        },
        {
          "when": {
            "inventory": {
              "includes": "stuffed"
            }
          },
          "text": "You hold the stuffed animal against your chest. It still smells like your bedroom."
        },
        {
          "when": {
            "inventory": {
              "includes": "photograph"
            }
          },
          "text": "You look at Grandma’s photograph again. The house in the picture looks exactly like the one you remember. You wonder whether anyone will recognize it now."
        },
        {
          "when": {
            "decisions.familyLoss": {
              "eq": true
            },
            "pets.dog.following": {
              "eq": true
            },
            "pets.cat.secured": {
              "eq": true
            }
          },
          "text": "Both pets are beside them. Lily still cannot make the count come out right."
        }
      ],
      "choices": [
        {
          "id": "years",
          "label": "Stay with your family",
          "next": "years"
        }
      ]
    },
    "years": {
      "chapter": 6,
      "fade": true,
      "beats": [
        {
          "text": "Many years later."
        }
      ],
      "next": "legend"
    },
    "legend": {
      "location": "living",
      "chapter": 6,
      "beats": [
        {
          "speaker": "Child",
          "text": "Grandma, tell me about the flood again."
        },
        {
          "speaker": "Older Lily",
          "text": "Well, it started with three knocks."
        },
        {
          "speaker": "Child",
          "text": "Who was knocking?"
        },
        {
          "when": {
            "knowledge": {
              "includes": "creekTale"
            }
          },
          "speaker": "Older Lily",
          "text": "My grandma used to say the creek had a voice of its own. She said it would warn you before it flooded."
        },
        {
          "when": {
            "knowledge": {
              "includes": "creekTale"
            }
          },
          "speaker": "Child",
          "text": "Was she right?"
        },
        {
          "speaker": "Older Lily",
          "text": "I don’t know."
        },
        {
          "when": {
            "knowledge": {
              "includes": "photoStory"
            }
          },
          "speaker": "Older Lily",
          "text": "My grandma thought she knew how far the river could reach. She’d lived beside it her whole life."
        },
        {
          "when": {
            "knowledge": {
              "includes": "photoStory"
            }
          },
          "speaker": "Child",
          "text": "What happened?"
        },
        {
          "when": {
            "knowledge": {
              "includes": "photoStory"
            }
          },
          "speaker": "Older Lily",
          "text": "It reached places it had never reached before."
        },
        {
          "when": {
            "decisions.evacuated": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "I remember my father telling us to leave. We didn’t understand why until we looked back at the house."
        },
        {
          "when": {
            "decisions.evacuated": {
              "ne": true
            }
          },
          "speaker": "Older Lily",
          "text": "We thought we still had time. By the time we realized we didn’t, the water had already surrounded us."
        },
        {
          "when": {
            "inventory": {
              "includes": "stuffed"
            }
          },
          "speaker": "Older Lily",
          "text": "I carried the little animal Grandma gave me. Sometimes a familiar thing helps you tell a frightening story."
        },
        {
          "when": {
            "knowledge": {
              "includes": "oldLetter"
            }
          },
          "speaker": "Older Lily",
          "text": "I found a letter from my great-grandmother. Her father said the creek would knock before it came to collect something. She may have heard it too."
        },
        {
          "when": {
            "knowledge": {
              "includes": "atticSound"
            }
          },
          "speaker": "Older Lily",
          "text": "Something scraped over the attic roof. It could have been a branch. I’ve never been certain."
        },
        {
          "when": {
            "decisions.replacedBatteries": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "The flashlight died while I looked for our cat. I still remember the little click when fresh batteries brought it back."
        },
        {
          "when": {
            "decisions.earlyWarning": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "We heard the warning on a little radio. That voice gave us a chance to leave sooner."
        },
        {
          "when": {
            "decisions.treated": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "Grandma scraped her hand on the way out. I had carried a kit instead of another keepsake. Mom wrapped her hand with it."
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "Our dog stayed beside me. I remember his warmth against my legs as clearly as the rain."
        },
        {
          "when": {
            "pets.cat.secured": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "The cat rode in a carrier with Mom. I could hear her, even through the rain."
        },
        {
          "when": {
            "pets.dog.following": {
              "ne": true
            }
          },
          "speaker": "Older Lily",
          "text": "We left without the dog. I kept picturing him under the kitchen table. I still wish I knew what happened to him."
        },
        {
          "when": {
            "pets.cat.secured": {
              "ne": true
            }
          },
          "speaker": "Older Lily",
          "text": "I couldn’t bring the cat with us. Some parts of a story never get an answer."
        },
        {
          "when": {
            "inventory": {
              "includes": "photograph"
            }
          },
          "speaker": "Older Lily",
          "text": "I kept the old flood photograph. In it our house is dry, far above the water. That is not the house I saw when we left."
        },
        {
          "when": {
            "inventory": {
              "includes": "stuffed",
              "invert": true
            }
          },
          "speaker": "Older Lily",
          "text": "My little stuffed animal didn’t make it out with us. I remember it as clearly as anything I carried."
        },
        {
          "when": {
            "decisions.familyLoss": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "My grandma didn’t come home. We waited while the water rose. I remember the light that passed us, and the sound of the landing breaking."
        },
        {
          "when": {
            "decisions.momHelpLight": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "We used the last of Mom’s phone light looking for the cat. After that, we had no phone to call for help. I had never understood how small a battery could make the world."
        },
        {
          "when": {
            "decisions.improvisedRescue": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "Our light was dead. Our phone was dead. A bright blanket at the window was how we finally made someone see us."
        },
        {
          "when": {
            "decisions.bracedGrandma": {
              "eq": true
            },
            "decisions.evacuated": {
              "eq": true
            }
          },
          "speaker": "Older Lily",
          "text": "We took a moment to support Grandma’s ankle. It helped her climb, but we watched the path while Mom worked. We could not be sure that moment was ours to take."
        },
        {
          "when": {
            "decisions.preparedWindow": {
              "eq": true
            },
            "decisions.familyLoss": {
              "ne": true
            }
          },
          "speaker": "Older Lily",
          "text": "We cleared a place to lift Grandma through the window. A rescue light passed while we did it. Helping her and being seen felt like two things we could not do at once."
        },
        {
          "when": {
            "decisions.bracedGrandma": {
              "eq": true
            },
            "decisions.evacuated": {
              "ne": true
            }
          },
          "speaker": "Older Lily",
          "text": "We took a moment to support Grandma’s ankle. By the time we were ready, we couldn’t take the path. We went upstairs and waited for help."
        },
        {
          "speaker": "Child",
          "text": "Do you think it’ll happen again?"
        },
        {
          "text": "Lily looks toward the window. It’s raining."
        },
        {
          "text": "KNOCK."
        },
        {
          "text": "KNOCK."
        },
        {
          "text": "KNOCK.",
          "effect": "knocks"
        }
      ],
      "next": "ending"
    },
    "ending": {
      "fade": true,
      "beats": [
        {
          "text": "THREE KNOCKS"
        }
      ]
    },
    "knocks": {
      "effects": [
        {
          "add": "knowledge",
          "value": "secondKnocks"
        }
      ],
      "beats": [
        {
          "text": "Dad checks the uphill path while Mom gathers the family. Suddenly, everything seems unusually quiet."
        },
        {
          "text": "KNOCK."
        },
        {
          "text": "KNOCK."
        },
        {
          "text": "KNOCK.",
          "effect": "knocks"
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            }
          },
          "text": "The dog begins barking.",
          "effect": "bark",
          "petCue": "dog"
        },
        {
          "speaker": "Lily",
          "text": "It’s back."
        },
        {
          "speaker": "Grandma",
          "text": "Everybody away from the door."
        },
        {
          "speaker": "Lily",
          "text": "What is it?"
        },
        {
          "text": "A scraping sound travels across the porch. Something strikes the side of the house."
        },
        {
          "speaker": "Mom",
          "text": "Lily, come here. Now."
        }
      ],
      "next": "decision"
    },
    "decision": {
      "redirect": [
        {
          "when": {
            "routes.uphill": {
              "eq": "flooded"
            }
          },
          "next": "blocked"
        }
      ],
      "beats": [
        {
          "speaker": "Dad",
          "text": "The road’s gone. There’s still a path behind the house that goes up the hill."
        },
        {
          "speaker": "Mom",
          "text": "Is it safe?"
        },
        {
          "speaker": "Dad",
          "text": "It’s still dry. But we need to leave now."
        },
        {
          "speaker": "Grandma",
          "text": "I don’t trust my ankle on that slope."
        },
        {
          "speaker": "Mom",
          "text": "We can support her on the climb. A wrap would help, but that takes time."
        },
        {
          "when": {
            "pets.cat.secured": {
              "ne": true
            }
          },
          "speaker": "Lily",
          "text": "And the cat is still inside."
        },
        {
          "when": {
            "pets.dog.following": {
              "ne": true
            }
          },
          "speaker": "Lily",
          "text": "We haven’t brought the dog either."
        },
        {
          "speaker": "Dad",
          "text": "The path is dry now. A short trip might still be possible, but I can’t promise how long it stays that way."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave now with whoever is ready",
          "icon": "evacuate",
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ],
          "next": "escape",
          "risk": "Use the dry route now. Grandma must climb without extra support; missing pets stay behind."
        },
        {
          "id": "time",
          "label": "Help Grandma or bring a missing pet",
          "icon": "talk",
          "cost": 0,
          "next": "moreTime",
          "risk": "Choose one short task before leaving. The path may close during it."
        },
        {
          "id": "upstairs",
          "label": "Keep Grandma sheltered upstairs",
          "icon": "upstairs",
          "next": "stayDiscussion",
          "risk": "Avoid the steep climb, but depend on rescuers reaching the house."
        }
      ]
    },
    "blocked": {
      "location": "living",
      "beats": [
        {
          "speaker": "Dad",
          "text": "There’s water everywhere. We can’t get out that way anymore."
        },
        {
          "speaker": "Mom",
          "text": "Everybody upstairs."
        }
      ],
      "choices": [
        {
          "id": "gather",
          "label": "Help gather everyone upstairs",
          "icon": "upstairs",
          "next": "shelter"
        },
        {
          "id": "attic",
          "label": "Suggest hiding in the attic",
          "next": "atticUnsafe"
        }
      ]
    },
    "shelter": {
      "location": "upstairs",
      "chapter": 4,
      "effects": [
        {
          "set": "decisions.gathered",
          "value": true
        }
      ],
      "beats": [
        {
          "text": "Your family gathers on the highest accessible floor beside a window with a way out. The enclosed attic stays shut."
        },
        {
          "text": "The sound of water moving through the house is louder than the rain."
        },
        {
          "text": "Furniture shifts downstairs with a heavy, hollow crash."
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            }
          },
          "text": "The dog whines and presses against Lily’s legs.",
          "effect": "whimper",
          "petCue": "dog"
        },
        {
          "speaker": "Lily",
          "text": "Is it going to reach us?"
        },
        {
          "speaker": "Dad",
          "text": "We’re going to stay together."
        },
        {
          "speaker": "Dad",
          "text": "We need rescuers to know exactly where we are. Nobody goes back downstairs. We signal now."
        },
        {
          "when": {
            "equipment.phoneReserve": {
              "eq": false
            }
          },
          "text": "Mom tries her phone once more. Its screen stays black."
        }
      ],
      "choices": [
        {
          "id": "signal",
          "label": "Signal for help now",
          "next": "rescue",
          "icon": "flashlight"
        },
        {
          "id": "wait",
          "label": "Prepare the window for Grandma first",
          "next": "rescueDelay",
          "cost": 2,
          "effects": [
            {
              "increment": "decisions.rescueDelays",
              "value": 1
            },
            {
              "set": "decisions.preparedWindow",
              "value": true
            }
          ],
          "risk": "Make her transfer safer, but a rescue crew may pass before you signal."
        }
      ]
    },
    "rescue": {
      "beats": [
        {
          "when": {
            "equipment.phoneReserve": {
              "eq": true
            }
          },
          "text": "Mom reaches emergency services. She gives the address, the upstairs window, and the number of people. A crew confirms their location."
        },
        {
          "when": {
            "equipment.flashlightWorking": {
              "eq": true
            }
          },
          "text": "Lily keeps flashing the working light through the window. After a while, a rescue light turns toward them."
        },
        {
          "text": "The family stays clear of the shifting stairwell. Trained rescuers reach the window and direct everyone to safety."
        },
        {
          "when": {
            "decisions.preparedWindow": {
              "eq": true
            }
          },
          "text": "The cleared window gives the crew room to help Grandma across without jolting her ankle."
        },
        {
          "when": {
            "decisions.preparedWindow": {
              "ne": true
            }
          },
          "text": "The crew clears the window in a hurry. Grandma cries out as her sore ankle catches the frame. It is bruised by the time they reach shelter."
        }
      ],
      "choices": [
        {
          "id": "together",
          "label": "Stay together as you leave",
          "next": "outcome"
        }
      ],
      "redirect": [
        {
          "when": {
            "equipment.flashlightWorking": {
              "ne": true
            },
            "equipment.phoneReserve": {
              "eq": false
            }
          },
          "next": "unlitRescue"
        }
      ]
    },
    "atticUnsafe": {
      "beats": [
        {
          "speaker": "Lily",
          "text": "What about the attic? It’s higher!"
        },
        {
          "speaker": "Dad",
          "text": "There’s no proper way out of there. We’d be trapped."
        }
      ],
      "next": "shelter"
    },
    "moreTime": {
      "redirect": [
        {
          "when": {
            "routes.uphill": {
              "eq": "flooded"
            }
          },
          "next": "tooLate"
        }
      ],
      "beats": [
        {
          "speaker": "Mom",
          "text": "One thing, Lily. We can make a supporting wrap for Grandma, or bring the nearest missing pet. We can’t do everything."
        },
        {
          "speaker": "Dad",
          "text": "Or we leave right now. Tell me what matters most, and then we act."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave now",
          "next": "escape",
          "icon": "evacuate",
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ]
        },
        {
          "id": "pet",
          "label": "Bring the nearest missing pet",
          "next": "retrievePet",
          "require": {
            "decisions.petTrip": {
              "ne": true
            }
          },
          "requireAny": [
            {
              "pets.dog.following": {
                "ne": true
              }
            },
            {
              "pets.cat.secured": {
                "ne": true
              }
            }
          ],
          "risk": "Bring a companion, but risk losing the dry route.",
          "costKey": "petRetrievalCost"
        },
        {
          "id": "brace",
          "label": "Support Grandma’s ankle first",
          "next": "braceGrandma",
          "cost": 2,
          "icon": "firstaid",
          "effects": [
            {
              "set": "decisions.bracedGrandma",
              "value": true
            }
          ],
          "risk": "Helps her avoid a fall on the climb. The dry route may close while you prepare."
        }
      ]
    },
    "tooLate": {
      "location": "living",
      "beats": [
        {
          "speaker": "Dad",
          "text": "No. Water’s crossed the path. Nobody goes looking for anything now."
        },
        {
          "text": "The last dry strip disappears beneath moving water. Going back to the path is no longer an option."
        }
      ],
      "next": "blocked"
    },
    "retrievePet": {
      "effects": [
        {
          "set": "decisions.petTrip",
          "value": true
        }
      ],
      "redirect": [
        {
          "when": {
            "routes.uphill": {
              "eq": "flooded"
            }
          },
          "next": "tooLate"
        },
        {
          "when": {
            "pets.dog.following": {
              "ne": true
            }
          },
          "next": "getDog"
        },
        {
          "when": {
            "pets.cat.secured": {
              "ne": true
            }
          },
          "next": "getCat"
        }
      ],
      "beats": [
        {
          "speaker": "Mom",
          "text": "Both pets are with us. We have to go."
        }
      ],
      "next": "lastChance"
    },
    "lastChance": {
      "location": "living",
      "beats": [
        {
          "speaker": "Dad",
          "text": "Everyone here? We leave now, or we stay upstairs. No more searching."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave together",
          "icon": "evacuate",
          "next": "escape",
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ]
        },
        {
          "id": "stay",
          "label": "Go upstairs together",
          "icon": "upstairs",
          "next": "shelter"
        }
      ],
      "redirect": [
        {
          "when": {
            "routes.uphill": {
              "eq": "flooded"
            }
          },
          "next": "tooLate"
        }
      ]
    },
    "getDog": {
      "location": "kitchen",
      "effects": [
        {
          "set": "pets.dog.following",
          "value": true
        },
        {
          "set": "decisions.petTrip",
          "value": true
        },
        {
          "set": "pets.dog.seen",
          "value": true
        }
      ],
      "beats": [
        {
          "speaker": "Mom",
          "text": "The kitchen floor is still dry. Just the dog, Lily. No belongings."
        },
        {
          "text": "The dog crawls out from under the table and follows Lily back to Mom."
        }
      ],
      "next": "lastChance"
    },
    "getCat": {
      "location": "bedroom",
      "effects": [
        {
          "set": "pets.cat.secured",
          "value": true
        },
        {
          "set": "decisions.petTrip",
          "value": true
        },
        {
          "set": "pets.cat.seen",
          "value": true
        }
      ],
      "beats": [
        {
          "text": "The upstairs bedroom is still accessible by dry stairs. Mom helps Lily secure the cat in the carrier. They return without searching for anything else."
        }
      ],
      "next": "lastChance"
    },
    "stayDiscussion": {
      "beats": [
        {
          "speaker": "Lily",
          "text": "Grandma wouldn’t have to climb if we stayed upstairs."
        },
        {
          "speaker": "Mom",
          "text": "That’s true. We’d have a window to signal from, and we can keep her ankle still."
        },
        {
          "speaker": "Dad",
          "text": "But we’d depend on a rescue crew getting here. The water could reach us first. The uphill path is still dry right now."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave while the path is dry",
          "next": "escape",
          "icon": "evacuate",
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ]
        },
        {
          "id": "shelter",
          "label": "Move upstairs together",
          "next": "shelter",
          "icon": "upstairs",
          "risk": "Keep Grandma off the slope. Trade a dry escape for uncertain rescue."
        }
      ]
    },
    "attic": {
      "location": "attic",
      "beats": [
        {
          "text": "The stairs creak beneath your feet. The rain is much louder up here."
        },
        {
          "speaker": "Lily",
          "text": "I hate this room."
        },
        {
          "text": "An old trunk sits beneath the rafters."
        }
      ],
      "choices": [
        {
          "id": "trunk",
          "label": "Open the old trunk",
          "object": "trunk",
          "next": "photograph"
        },
        {
          "id": "return",
          "label": "Go back downstairs",
          "next": "phoneWarning"
        }
      ]
    },
    "photograph": {
      "effects": [
        {
          "add": "knowledge",
          "value": "photoStory"
        }
      ],
      "beats": [
        {
          "text": "Inside are old letters, photographs, and newspaper clippings. One photograph shows Grandma standing beside a flooded road."
        },
        {
          "speaker": "Lily",
          "text": "That’s our house."
        },
        {
          "text": "The floodwater is nowhere near it."
        }
      ],
      "choices": [
        {
          "id": "takePhoto",
          "label": "Take the photograph",
          "object": "photograph",
          "give": "photograph",
          "next": "letter"
        },
        {
          "id": "leavePhoto",
          "label": "Leave it in the trunk",
          "next": "letter"
        }
      ]
    },
    "letter": {
      "effects": [
        {
          "add": "knowledge",
          "value": "oldLetter"
        }
      ],
      "beats": [
        {
          "text": "Beneath the photograph is a handwritten letter from Lily’s great-grandmother."
        },
        {
          "text": "“Your father always said the creek would knock before it came to collect something. I never believed him until that night.”"
        },
        {
          "speaker": "Lily",
          "text": "What happened that night?"
        },
        {
          "text": "The next page is missing."
        }
      ],
      "next": "atticKnocks"
    },
    "atticKnocks": {
      "beats": [
        {
          "text": "Three knocks sound somewhere above the rafters."
        },
        {
          "text": "KNOCK."
        },
        {
          "text": "KNOCK."
        },
        {
          "text": "KNOCK."
        },
        {
          "when": {
            "pets.dog.following": {
              "eq": true
            }
          },
          "text": "The dog lifts his head and growls.",
          "effect": "growl",
          "petCue": "dog"
        }
      ],
      "choices": [
        {
          "id": "investigate",
          "label": "Investigate the sound",
          "next": "roofSound",
          "cost": 1
        },
        {
          "id": "grandma",
          "label": "Call for Grandma",
          "next": "grandmaAttic",
          "icon": "talk",
          "cost": 1
        },
        {
          "id": "return",
          "label": "Return downstairs",
          "next": "atticWindow"
        }
      ]
    },
    "roofSound": {
      "effects": [
        {
          "add": "knowledge",
          "value": "atticSound"
        }
      ],
      "beats": [
        {
          "text": "Something scrapes over the roof. A branch could reach that corner. Lily cannot see what struck the wood."
        },
        {
          "speaker": "Lily",
          "text": "Is somebody there?"
        },
        {
          "text": "Only rain answers."
        }
      ],
      "next": "atticWindow"
    },
    "atticWindow": {
      "beats": [
        {
          "text": "For a moment, you think you’re looking at the river. Then you realize you’re looking at the road."
        }
      ],
      "next": "photoReturn"
    },
    "photoReturn": {
      "location": "living",
      "beats": [
        {
          "speaker": "Lily",
          "text": "Grandma, the water wasn’t even close to the house in the picture."
        },
        {
          "speaker": "Grandma",
          "text": "No, it wasn’t."
        },
        {
          "speaker": "Lily",
          "text": "Then why is it here now?"
        },
        {
          "text": "Grandma looks toward the old trunk’s photograph."
        },
        {
          "speaker": "Grandma",
          "text": "I don’t know, sweetheart."
        }
      ],
      "next": "phoneWarning"
    },
    "grandmaAttic": {
      "effects": [
        {
          "add": "knowledge",
          "value": "creekTale"
        }
      ],
      "beats": [
        {
          "speaker": "Lily",
          "text": "Grandma? Did you hear that?"
        },
        {
          "speaker": "Grandma",
          "text": "My mother said the creek would knock before it rose. I never knew if she meant a sound, or something to make children listen."
        },
        {
          "speaker": "Lily",
          "text": "Is that what this is?"
        },
        {
          "speaker": "Grandma",
          "text": "I don’t know, sweetheart. Come down now."
        }
      ],
      "next": "atticWindow"
    },
    "radioWarning": {
      "location": "living",
      "chapter": 3,
      "effects": [
        {
          "set": "decisions.danger",
          "value": true
        },
        {
          "set": "decisions.warningReceived",
          "value": true
        },
        {
          "set": "decisions.warningSource",
          "value": "radio"
        },
        {
          "set": "decisions.earlyWarning",
          "value": true
        }
      ],
      "beats": [
        {
          "text": "Before anyone goes upstairs, the radio breaks into an emergency broadcast."
        },
        {
          "text": "FLASH FLOOD EMERGENCY. Seek higher ground immediately. Do not travel through flooded areas.",
          "alert": true
        },
        {
          "speaker": "Dad",
          "text": "We need to go. I’ll check the uphill path from the landing."
        },
        {
          "speaker": "Grandma",
          "text": "My ankle’s giving out. I can walk, but not quickly up that hill."
        },
        {
          "speaker": "Mom",
          "text": "We can help her climb, or keep her here and call for a rescue. Neither is certain.",
          "when": {
            "equipment.phoneReserve": {
              "eq": true
            }
          }
        },
        {
          "when": {
            "equipment.phoneReserve": {
              "eq": false
            }
          },
          "speaker": "Mom",
          "text": "We can help her climb, or move upstairs and signal for help. The phone is dead, so we can’t call."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Leave with the family now",
          "next": "escape",
          "icon": "evacuate",
          "require": {
            "routes.uphill": {
              "eq": "dry"
            }
          },
          "effects": [
            {
              "set": "decisions.evacuated",
              "value": true
            }
          ]
        },
        {
          "id": "check",
          "label": "Stay beside Dad as he checks",
          "next": "knocks",
          "icon": "talk"
        }
      ]
    },
    "momLight": {
      "effects": [
        {
          "set": "decisions.momHelpLight",
          "value": true
        },
        {
          "set": "equipment.phoneReserve",
          "value": false
        }
      ],
      "beats": [
        {
          "speaker": "Mom",
          "text": "I’ll use the last of my phone’s light. Stay close."
        },
        {
          "text": "They find the edge of the bed just as the screen goes dark. Mom tries the power button again. Nothing."
        },
        {
          "speaker": "Lily",
          "text": "It’s dead?"
        },
        {
          "speaker": "Mom",
          "text": "Yes. We’ll need another way to get help if we can’t leave."
        }
      ],
      "next": "bedroom"
    },
    "flashlightFails": {
      "effects": [
        {
          "set": "equipment.flashlightWorking",
          "value": false
        }
      ],
      "beats": [
        {
          "text": "The flashlight flickers across the bed, dims, then goes out."
        },
        {
          "speaker": "Lily",
          "text": "No. Not now."
        }
      ],
      "next": "lightChoice"
    },
    "lightChoice": {
      "redirect": [
        {
          "when": {
            "inventory": {
              "includes": "batteries",
              "invert": true
            }
          },
          "next": "darkSearch"
        }
      ],
      "beats": [
        {
          "speaker": "Lily",
          "text": "I brought spare batteries."
        }
      ],
      "choices": [
        {
          "id": "replace",
          "label": "Replace the batteries",
          "next": "bedroom",
          "icon": "batteries",
          "require": {
            "inventory": {
              "includes": "batteries"
            }
          },
          "effects": [
            {
              "remove": "batteries"
            },
            {
              "set": "equipment.flashlightWorking",
              "value": true
            },
            {
              "set": "decisions.replacedBatteries",
              "value": true
            }
          ],
          "beats": [
            {
              "text": "The new batteries click into place. The beam comes back. The empty sleeve is left on the dresser."
            }
          ],
          "risk": "Restores the light without losing time."
        },
        {
          "id": "dark",
          "label": "Keep searching in the dark",
          "next": "slowSearch",
          "cost": 2,
          "costKey": "darkSearchCost",
          "risk": "Slow search. Saves the spare batteries."
        }
      ]
    },
    "dadEarly": {
      "effects": [
        {
          "set": "decisions.talkedDad",
          "value": true
        }
      ],
      "beats": [
        {
          "speaker": "Dad",
          "text": "The rain’s getting worse. Water’s running across the road already."
        },
        {
          "speaker": "Lily",
          "text": "Can you still get out?"
        },
        {
          "speaker": "Dad",
          "text": "I’m watching the path behind the house. Stay inside with your mom for now."
        }
      ],
      "redirect": [],
      "next": "conversationReturn"
    },
    "conversationReturn": {
      "redirect": [
        {
          "when": {
            "decisions.momTask": {
              "eq": true
            }
          },
          "next": "familyHub"
        }
      ],
      "beats": [
        {
          "speaker": "Mom",
          "text": "Lily? Could you come over here?"
        }
      ],
      "choices": [
        {
          "id": "mom",
          "label": "Talk to Mom",
          "next": "momTask",
          "character": "Mom"
        }
      ]
    },
    "grandmaEarly": {
      "effects": [
        {
          "set": "decisions.talkedGrandma",
          "value": true
        },
        {
          "add": "knowledge",
          "value": "oldFloods"
        }
      ],
      "beats": [
        {
          "speaker": "Grandma",
          "text": "The creek flooded across the road when I was young. Your grandfather carried me home."
        },
        {
          "speaker": "Lily",
          "text": "Did it reach the house?"
        },
        {
          "speaker": "Grandma",
          "text": "Never. Not in all the years I’ve lived here."
        }
      ],
      "next": "conversationReturn"
    },
    "slowSearch": {
      "beats": [
        {
          "text": "Lily feels along the floor, stopping at every sound. By the time her hand reaches the bed, the gutter outside has overflowed."
        },
        {
          "speaker": "Dad",
          "text": "Lily? Hurry. The water’s coming up faster."
        }
      ],
      "next": "bedroom"
    },
    "rescueDelay": {
      "redirect": [
        {
          "when": {
            "decisions.rescueDelays": {
              "min": 2
            }
          },
          "next": "fatalRescue"
        }
      ],
      "beats": [
        {
          "text": "Dad clears a chair from the window and Mom steadies Grandma beside it. Getting her out will be easier now."
        },
        {
          "text": "While they work, a rescue light passes beyond the window without turning toward them."
        },
        {
          "speaker": "Mom",
          "text": "They didn’t see us."
        },
        {
          "speaker": "Grandma",
          "text": "The quilt—could you put it round me? I’m shaking."
        },
        {
          "speaker": "Dad",
          "text": "The landing is shifting. If it gives way, someone could be killed. Signal now; I’ll stay beside her."
        }
      ],
      "choices": [
        {
          "id": "signal",
          "label": "Signal now—make them see us",
          "next": "rescue",
          "icon": "flashlight"
        },
        {
          "id": "waitAgain",
          "label": "Keep Grandma warm before signaling",
          "next": "fatalRescue",
          "cost": 3,
          "effects": [
            {
              "increment": "decisions.rescueDelays",
              "value": 1
            }
          ],
          "risk": "Comfort her now, but the landing may collapse before help arrives."
        }
      ]
    },
    "unlitRescue": {
      "beats": [
        {
          "text": "The flashlight is dead. So is the phone. Lily’s voice disappears into the rain."
        },
        {
          "text": "A boat’s light sweeps past the house. Without a call or a beam at the window, the crew does not stop."
        },
        {
          "speaker": "Mom",
          "text": "We need something they can see. That bright blanket—hold it up here, away from the stairwell."
        }
      ],
      "choices": [
        {
          "id": "cloth",
          "label": "Signal with the bright blanket",
          "next": "clothRescue",
          "cost": 1,
          "risk": "Keep everyone at the window while you signal."
        },
        {
          "id": "wait",
          "label": "Wait for another boat",
          "next": "rescueDelay",
          "cost": 2,
          "effects": [
            {
              "increment": "decisions.rescueDelays",
              "value": 1
            }
          ],
          "risk": "They may miss the house again. The landing is moving."
        }
      ]
    },
    "clothRescue": {
      "effects": [
        {
          "set": "decisions.improvisedRescue",
          "value": true
        }
      ],
      "beats": [
        {
          "text": "They stretch the blanket across the window and call together. At last, an answering light stops and turns."
        },
        {
          "text": "A crew approaches and directs their rescue. Dad keeps Grandma away from the stairwell as the family leaves one by one."
        },
        {
          "when": {
            "decisions.preparedWindow": {
              "eq": true
            }
          },
          "text": "The space Dad cleared makes Grandma’s transfer easier."
        }
      ],
      "choices": [
        {
          "id": "together",
          "label": "Stay together as you leave",
          "next": "outcome"
        }
      ]
    },
    "fatalRescue": {
      "effects": [
        {
          "set": "decisions.familyLoss",
          "value": true
        },
        {
          "set": "family.Grandma.status",
          "value": "deceased"
        }
      ],
      "beats": [
        {
          "text": "The family waits in the dark. Then a deep crack travels through the floor."
        },
        {
          "text": "The landing gives way before rescuers reach the window. Dad pulls Lily back. Grandma disappears with it."
        },
        {
          "speaker": "Lily",
          "text": "Grandma?"
        },
        {
          "text": "Mom holds Lily at the window. A rescue crew finally reaches them, but Grandma does not come out with the family."
        }
      ],
      "choices": [
        {
          "id": "leave",
          "label": "Go with Mom and the rescuers",
          "next": "outcome"
        }
      ]
    },
    "braceGrandma": {
      "beats": [
        {
          "when": {
            "inventory": {
              "includes": "firstaid"
            }
          },
          "text": "Mom uses a supporting wrap from the first aid kit while Dad steadies Grandma."
        },
        {
          "when": {
            "inventory": {
              "includes": "firstaid",
              "invert": true
            }
          },
          "text": "Mom improvises a supporting wrap with a scarf while Dad steadies Grandma."
        },
        {
          "speaker": "Grandma",
          "text": "That feels firmer. Thank you."
        }
      ],
      "next": "lastChance"
    },
    "escapeCondition": {
      "redirect": [
        {
          "when": {
            "decisions.bracedGrandma": {
              "eq": true
            }
          },
          "next": "hillArrival"
        }
      ],
      "next": "injury"
    }
  },
  "timing": {
    "routeCloses": 9,
    "atticCloses": 6,
    "phoneWarningDelay": 2,
    "darkSearchCost": 2,
    "dogRescueCost": 3,
    "catRescueCost": 4,
    "petRetrievalCost": 3
  }
};
if (typeof module !== 'undefined') {
  require('./branches.js')(SURVIVAL);
  module.exports = SURVIVAL;
}
