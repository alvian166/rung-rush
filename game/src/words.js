// The game's whole dictionary: common English words, packed as space-separated strings and
// split at load. Only words in these lists count as rungs, and the puzzle picker only deals
// start/target pairs the solver can connect, so every climb it offers can be finished.

const WORDS_3 = `act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bib bid big bin bit bow box boy bud bug bun bus but buy
cab can cap car cat cod cog con cop cow coy cry cub cue cup cut dab dam day den dew did die dig
dim dip doc dog dot dry dub due dug ear eat eel egg ego elf elk elm end era eve eye fan far fat
fax fed fee few fig fin fir fit fix flu fly fog for fox fry fun fur gag gal gap gas gem get gig
gin got gum gun gut guy gym ham has hat hay hen her hey hid him hip his hit hog hop hot how hub
hue hug hum hut ice ill ink inn ion jam jar jaw jet job jog jot joy jug jut keg ken key kid kin
kit lab lad lag lam lap law lay leg let lid lie lip lit log lot low mad man map mat may men met
mix mob mom mop mud mug nap net new nil nod nor not now nut oak oar oat odd off oil old one opt
orb ore our out owl own pad pal pan par pat paw pay pea peg pen pep per pet pie pig pin pit ply
pod pop pot pow pro pry pub pun pup put rag ram ran rap rat raw ray red rib rid rig rim rip rob
rod rot row rub rug rum run rut sad sag sal sap sat saw say sea see set sew she shy sib sid sig
sim sin sip sir sis sit six ski sky sly sob sod sol son sop sow soy spa spy sty sub sue sum sun
sup tab tad tag tam tan tap tar tat tea tee ten tie tin tip toe tog tom ton too top tot tow toy
try tub tug tun two use van vat vet via vie vow war was wax way web wed wee wet who why wig win
wit wok won yak yam yap yaw yea yes yet you zip zoo`;

const WORDS_4 = `able acid aged also area army atom aunt auto away axis baby back bail bait bake bald ball
band bank bare bark barn base bash bass bath bats bead beak beam bean bear beat beef been beer
bell belt bend bent best bets bias bike bill bird bite blew blog blow blue blur boat body boil
bold bolt bomb bond bone book boom boot bore born boss both bout bowl bulk bull bump bunk buoy
burn bury bush busy butt buzz cafe cage cake calf call calm came camp cane cape card care carp
cart case cash cast cats cave cell cent chap char chat chef chew chin chip chop city clad clam
clan clap claw clay clip club clue coal coat code coil coin cold colt comb come cone cook cool
cope copy cord core cork corn cost cozy crab crew crib crop crow cube cues cult cup curb cure
curl cute dame damp dare dark darn dart dash data date dawn days daze dead deaf deal dean dear
debt deck deed deem deep deer deft deny desk dial dice died diet digs dime dine ding dire dirt
dish disk dive dock does dogs doll dome done doom door dose dots dove down doze drag draw drew
drip drop drum dual duck dude dues duet dull duly dump dune dusk dust duty each earn ears ease
east easy eats echo edge edit eels eggs else emit ends epic eras even ever evil exam exit eyes
face fact fade fail fair fake fall fame fans fare farm fast fate fear feat feed feel feet fell
felt fern file fill film find fine fire firm fish fist fits five flag flat flaw flea fled flee
flex flip flow foam foil fold folk fond food fool foot ford fore fork form fort foul four free
frog from fuel full fund funk furs fuse fuss gain gala game gap gasp gate gave gaze gear gems
germ gift gild girl give glad glam glow glue goal goat goes gold golf gone good gore gown grab
gram gray grid grim grin grip grit grow grub gulf gull gulp gums guns gust guts guys hail hair
half hall halo halt hand hang hard harm harp hash haste hats haul have hawk haze head heal heap
hear heat heel held hell helm help herb herd here hero hers hide high hike hill hint hips hire
hiss hits hive hoax hold hole holy home hone hood hoof hook hope horn hose host hour howl huge
hull hunt hurt hush hut hymn icon idea idle idol inch into iron item jazz jeans jerk jest jets
join joke jolt jump junk jury just keen keep kept keys kick kids kill kiln kind king kiss kite
knee knew knit knot know labs lace lack lady laid lake lamb lame lamp land lane laps lard lark
lash last late lava lawn laws lazy lead leaf leak lean leap left lend lens lent less liar lick
lids lied lien lies life lift like limb lime line link lion lips list live load loan lock loft
logo lone long look loom loop loot lord lose loss lost lots loud love lows luck lull lump lung
lure lush lust lute maid mail main make male mall malt mane many maps mare mark mars mash mask
mass mast mate math maze meal mean meat meet melt memo mend menu mere mesh mess meta mice mild
mile milk mill mind mine mint mist mitt mix moan mock mode mold mole monk mood moon moor moose
mope more moss most moth move much muds mugs mule muse mush musk must mute myth nail name nape
naps navy near neat neck need nest nets news next nice nick nine node nods none noon norm nose
note noun nude null numb nuts oaks oars oath oats obey odds oils oily okay omen omit once ones
only onto open opts oral orbs ores ours outs oven over owed owes owls owns pace pack pact pads
page paid pail pain pair pale palm pane pang pans pant pare park part pass past path pats pave
paws pays peak pear peas peck peek peel peep peer pegs pelt pens pent perk pest pets pick pics
pier pies pigs pile pill pine ping pink pins pint pipe pits pity plan play plea plot plow plug
plus poem poet poke pole poll pond pool poor pope pore pork port pose post pots pour pout pray
prep prey price pride prime print prior prism prize probe prod prom prone proof prop prose
proud prove prow prune pubs pull pulp pulse pump puns punt pure purr push puts quad quaint
quake quart queen queer quell quest queue quick quid quiet quilt quit quiz quota quote race
rack radar radio raid rail rain raise rake rally ramp ranch range rank rant rape rare rash
rasp rate rats rave rays read real ream reap rear reed reef reel refs rein rely rend rent
repay reply rest ribs rice rich rid ride rigs rim rind ring riot ripe rise risk road roam roar
robe rock rode role roll roof rook room root rope rose rosy rots rough round rouse route rove
rows rub ruby rude ruin rule rumble run rungs rural rush rust rye sack safe sag said sail sake
sale salt same sand sane sang sank sash sauce save scale scan scar scare scene scent scheme
school scoop scope score scorn scout scowl scrap scream screw scrub scuba sculpt scum seal
seam search season seat second secret section secure seed seek seem seen seep seer sees self
sell send sense sent series serve set sets settle seven sever shade shaft shake shall shame
shape share shark sharp shave shawl shear shed sheep sheet shelf shell shield shift shin shine
ship shirt shock shoe shop shore short shot shout shove show shown shred shrewd shrill shrink
shrub shrug shuffle shut shy sick side sigh sight sign silk sill silly silo silt silver simple
since sing sink sire site sits size skew ski skid skill skin skip slab slam slant slap slash
slate slay sled sleek sleep sleet slice slick slide slight slim slime sling slink slip slit
slog slope slot slow slug slum slung slur smack small smart smash smear smell smelt smile smirk
smith smock smog smoke smooth smudge smug snack snag snail snake snap snare snarl sneak sneer
sneeze snide sniff snip snipe snoop snore snort snout snow snug soak soap soar sock sofa soft
soggy soil solar sold sole solid solo solve some song soon soot soothe sore sorry sort soul
soup sour space spade spam span spare spark spasm spawn speak spear spec speed spell spend
spent sphere spice spill spin spine spiral spirit spit spite splash split spoil spoke spoof
spook spool spoon sport spot spout spray spread spring sprint sprout spruce sprung spry spud
spun spur spy squad squall square squat squeak squeal squeeze squid squint squirm squirt stab
stable stack staff stage stair stake stale stalk stall stamp stand staple star stare stark
start stash state stay steady steak steal steam steed steel steep steer stem step stern stew
stick stiff still sting stink stir stock stoke stole stomach stone stood stool stoop stop
store storm story stove strain strand strap straw stray streak stream street stress stretch
strew strict stride strife strike string strip strive stroke stroll strong struck strum strut
stub stud study stuff stumble stump stun stunt sturdy style suave subdue subject submit subset
subtle suburb such suck sudden suffer sugar suit sulk sump sung sunk super supper supple supply
support suppose supreme sure surf surge surly survey survive suspect sustain swab swag swallow
swam swamp swan swap swarm swash sway swear sweat sweep sweet swell swept swift swim swims
swine swing swipe swirl swish swoosh sword swore sworn swum swung syllable symbol sync system
table tack tactic tag tail taint take tale talent talk tall tame tank tap tape target tarnish
tart task taste taunt taut taxi teach teak teal team tear teas tech teen teem teeth tell temper
temple tempt tend tense tent term test text than thank that thaw theatre their theme then theory
there these they thick thief thigh thin thing think third this thorn thorough those though
thought thread threat three threw thrill thrive throat throne throng through throw thrust thumb
thump thus tick ticket tide tidy tier ties tiger tight tile till tilt time tinge tint tiny tip
tire title toad toast today toffee tofu toil told toll tomb tome tone tong took tool toot tooth
top topic torch tore torn torrent toss total tote touch tough tour tout toward towel tower town
toy trace track trade trail train trait tramp trap trash travel tray tread treat tree trek
trench trend trial tribe trick tried tries trim trio trip trod troll troop trot trouble trout
troy truce truck true truly trump trunk trust truth tub tube tuck tuft tug tulip tumble tuna
tune tunic turf turn turret turtle tutor twang tweak tweed tweet twice twig twin twine twirl
twist two type typical ugly ulcer ultra umpire uncle under undid undo undue unfair unfit unfold
unhappy unhook unify union unique unit unity unjust unless unlike unlock`;

export const WORD_LISTS = { 3: WORDS_3, 4: WORDS_4 };

const cache = new Map();

/** The Set of valid words of one length, built once and cached. */
export function wordSet(length) {
  if (!cache.has(length)) {
    const words = WORD_LISTS[length].split(/\s+/).filter((w) => w.length === length);
    cache.set(length, new Set(words));
  }
  return cache.get(length);
}

/** Every valid word of one length, in list order. */
export function wordList(length) {
  return [...wordSet(length)];
}
