/**
 * Central registry — every visual element of the invitation is its own asset file.
 *
 *  hero/       layered pieces of the golden-arch scene (each animates independently)
 *  scenes/     palace photographs (lake palace split into building + reflection)
 *  fireworks/  individual firework bursts
 *  ornaments/  filigree corners, hanging lantern, glitter texture
 *  svg/        gold icons, dividers, frames and their moving parts
 */

// hero scene layers
import heroArch from "./assets/hero/arch.webp";
import heroShaftL from "./assets/hero/column-shaft-left.webp";
import heroShaftR from "./assets/hero/column-shaft-right.webp";
import heroBaseL from "./assets/hero/column-base-left.webp";
import heroBaseR from "./assets/hero/column-base-right.webp";
import heroLanternL from "./assets/hero/hero-lantern-left.webp";
import heroLanternR from "./assets/hero/hero-lantern-right.webp";
import heroFloor from "./assets/hero/floor.webp";
import heroFairy from "./assets/hero/fairy-lights.webp";
import starDust from "./assets/hero/stars.webp";

// scenes
import palaceLakeBuilding from "./assets/scenes/palace-lake-building.jpg";
import palaceLakeReflection from "./assets/scenes/palace-lake-reflection.jpg";
import palaceIndia from "./assets/scenes/palace-india.jpg";
import entryTerrace from "./assets/scenes/entry-terrace.jpg";

// fireworks
import fwA from "./assets/fireworks/fw-a.jpg";
import fwB from "./assets/fireworks/fw-b.jpg";
import fwC from "./assets/fireworks/fw-c.jpg";
import fwD from "./assets/fireworks/fw-d.jpg";
import fwE from "./assets/fireworks/fw-e.jpg";
import fwPurple from "./assets/fireworks/firework-purple.jpg";
import fwCluster from "./assets/fireworks/fireworks-cluster.jpg";

// ornaments
import corner from "./assets/ornaments/corner.webp";
import lantern from "./assets/ornaments/lantern.webp";
import glitter from "./assets/ornaments/gold-glitter.jpg";

// svg
import calendar from "./assets/svg/calendar.svg";
import clockFace from "./assets/svg/clock-face.svg";
import clockHour from "./assets/svg/clock-hand-hour.svg";
import clockMinute from "./assets/svg/clock-hand-minute.svg";
import pin from "./assets/svg/pin.svg";
import phone from "./assets/svg/phone.svg";
import phoneWaves from "./assets/svg/phone-waves.svg";
import mail from "./assets/svg/mail.svg";
import cheers from "./assets/svg/cheers.svg";
import cheersSparkle from "./assets/svg/cheers-sparkle.svg";
import dinner from "./assets/svg/dinner.svg";
import music from "./assets/svg/music.svg";
import giftBox from "./assets/svg/gift-box.svg";
import giftBow from "./assets/svg/gift-bow.svg";
import dividerStar from "./assets/svg/divider-star.svg";
import dividerStarCenter from "./assets/svg/divider-star-center.svg";
import dividerFlourish from "./assets/svg/divider-flourish.svg";
import dividerFlourishCenter from "./assets/svg/divider-flourish-center.svg";
import bottomFlourish from "./assets/svg/bottom-flourish.svg";
import rsvpFrame from "./assets/svg/rsvp-frame.svg";
import medallionRing from "./assets/svg/medallion-ring.svg";
import medallionShine from "./assets/svg/medallion-shine.svg";
import sparkle from "./assets/svg/sparkle.svg";
import fleurDivider from "./assets/svg/fleur-divider.svg";
import tapEnterFrame from "./assets/svg/tap-enter-frame.svg";
import tapHand from "./assets/svg/tap-hand.svg";
import partySwash from "./assets/svg/party-swash.svg";

export const ASSETS = {
  hero: {
    arch: heroArch,
    shaftL: heroShaftL,
    shaftR: heroShaftR,
    baseL: heroBaseL,
    baseR: heroBaseR,
    lanternL: heroLanternL,
    lanternR: heroLanternR,
    floor: heroFloor,
    fairy: heroFairy,
    stars: starDust,
  },
  scenes: { palaceLakeBuilding, palaceLakeReflection, palaceIndia, entryTerrace },
  fireworks: { a: fwA, b: fwB, c: fwC, d: fwD, e: fwE, purple: fwPurple, cluster: fwCluster },
  ornaments: { corner, lantern, glitter },
  svg: {
    calendar,
    clockFace,
    clockHour,
    clockMinute,
    pin,
    phone,
    phoneWaves,
    mail,
    cheers,
    cheersSparkle,
    dinner,
    music,
    giftBox,
    giftBow,
    dividerStar,
    dividerStarCenter,
    dividerFlourish,
    dividerFlourishCenter,
    bottomFlourish,
    rsvpFrame,
    medallionRing,
    medallionShine,
    sparkle,
    fleurDivider,
    tapEnterFrame,
    tapHand,
    partySwash,
  },
} as const;
