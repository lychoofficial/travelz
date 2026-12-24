"""Seed data ported from the frontend demo catalogue (lib/demo/*).

Runs once on startup when the packages table is empty. Creates the public
catalogue plus demo operations records (enquiries, bookings, payments, leads,
conversations, staff, suppliers, pricing rules and settings) and the staff /
demo customer accounts used to sign in.
"""

from datetime import date, datetime, timezone

from .models import (
    Booking,
    Conversation,
    Departure,
    Destination,
    Enquiry,
    Lead,
    Notification,
    Package,
    Payment,
    PricingRule,
    Refund,
    Setting,
    StaffMember,
    Supplier,
    User,
)
from .security import hash_password


def dt(value: str) -> datetime:
    return datetime.fromisoformat(value).replace(tzinfo=timezone.utc)


def d(value: str) -> date:
    return date.fromisoformat(value)


COMMON_CANCELLATION = [
    "More than 30 days before departure: full refund of amounts paid, minus a ₹1,500 per-person planning fee.",
    "15 to 30 days before departure: 75% of the package cost is refundable.",
    "7 to 14 days before departure: 50% of the package cost is refundable.",
    "Less than 7 days before departure: the booking is non-refundable, except for statutory or force-majeure cancellations.",
    "Refunds are processed to the original payment method within 10 working days of approval.",
]

COMMON_EXCLUSIONS = [
    "Airfare, visa fees and travel insurance unless listed under inclusions.",
    "Meals and beverages not mentioned in the itinerary.",
    "Personal expenses, optional activities and gratuities.",
    "Anything caused by circumstances beyond our control such as weather, strikes or road closures.",
]


def itinerary(items):
    return [{"day": i + 1, "title": t, "summary": s} for i, (t, s) in enumerate(items)]


DESTINATIONS = [
    dict(slug="kerala", name="Kerala", region="South India", country="India", category="domestic",
         tagline="Backwaters, tea hills and slow mornings.",
         description="Kerala asks you to slow down. Glide through palm-lined backwaters on a private houseboat, wake up to mist rolling over Munnar's tea estates, and finish on the quiet sands of Kovalam. Every day here feels a little longer than it should.",
         image="/images/kerala.jpg", best_time="September to March", ideal_duration="5 to 7 days",
         highlights=["Alleppey houseboat cruise", "Munnar tea estates", "Fort Kochi cafés", "Ayurvedic spa rituals"],
         starting_price=18999),
    dict(slug="ooty", name="Ooty", region="Nilgiris, South India", country="India", category="domestic",
         tagline="Cool air, tea gardens and the toy train.",
         description="The Nilgiris at their easiest: a UNESCO toy train climbing through eucalyptus forest, tea estates rolling toward Coonoor and a lake road made for unhurried evenings. A three-day reset that works for every generation.",
         image="/images/ooty.jpg", best_time="October to June", ideal_duration="3 to 4 days",
         highlights=["Nilgiri Mountain Railway", "Coonoor tea estates", "Ooty lake boating", "Dolphin's Nose viewpoint"],
         starting_price=9499),
    dict(slug="kashmir", name="Kashmir", region="North India", country="India", category="domestic",
         tagline="A valley that changes with every season.",
         description="Shikaras on Dal Lake, chinar trees turning gold in autumn, and Gulmarg's meadow rising into snow. Kashmir is all scale and stillness — best experienced unhurried, with a local host who knows which valley looks best this week.",
         image="/images/kashmir.jpg", best_time="March to October", ideal_duration="5 to 7 days",
         highlights=["Dal Lake shikara ride", "Gulmarg gondola", "Pahalgam valleys", "Srinagar old city walk"],
         starting_price=29999),
    dict(slug="rajasthan", name="Rajasthan", region="North India", country="India", category="domestic",
         tagline="Palaces, desert light and living craft.",
         description="Udaipur's lake palaces, Jaipur's pink sandstone and Jodhpur's blue lanes. Rajasthan rewards travellers who linger — a rooftop dinner here, a textile workshop there, and the long golden hour across the Thar.",
         image="/images/rajasthan.jpg", best_time="October to March", ideal_duration="6 to 8 days",
         highlights=["Udaipur lake palaces", "Amber Fort at sunrise", "Jodhpur blue city walk", "Thar desert camp"],
         starting_price=34999),
    dict(slug="goa", name="Goa", region="West India", country="India", category="domestic",
         tagline="Palm shade, long lunches, warm water.",
         description="Goa works on its own clock. North for cafés and music, south for empty beaches and old Portuguese churches, and the inland villages for everything in between. Easy to reach, difficult to leave.",
         image="/images/goa.jpg", best_time="November to February", ideal_duration="3 to 5 days",
         highlights=["Palolem beach mornings", "Fontainhas heritage walk", "Sunset river cruise", "Seafood shacks"],
         starting_price=14499),
    dict(slug="maldives", name="Maldives", region="Indian Ocean", country="Maldives", category="international",
         tagline="Overwater villas and a sea that glows.",
         description="Forty-five minutes by seaplane from Malé, the lagoon turns an impossible turquoise. Overwater villas, coral gardens and a house reef are the entire itinerary — which is exactly the point.",
         image="/images/maldives.jpg", best_time="November to April", ideal_duration="4 to 6 days",
         highlights=["Overwater villa stay", "House-reef snorkelling", "Seaplane transfer", "Private sandbank dinner"],
         starting_price=89999),
    dict(slug="dubai", name="Dubai", region="Middle East", country="UAE", category="international",
         tagline="Skyline drama, desert silence.",
         description="The Burj Khalifa by night, gold souks by afternoon, and a jeep rolling over red dunes at sunset. Dubai is built for contrast, and it works brilliantly as a short, high-energy family break.",
         image="/images/dubai.jpg", best_time="November to March", ideal_duration="4 to 6 days",
         highlights=["Burj Khalifa observation deck", "Desert safari with dinner", "Dubai Marina dhow cruise", "Old Dubai souks"],
         starting_price=42999),
    dict(slug="bali", name="Bali", region="Southeast Asia", country="Indonesia", category="international",
         tagline="Rice terraces, temples and slow luxury.",
         description="Ubud's emerald terraces and waterfall temples, then the cliff-edge sunsets of Uluwatu. Bali manages to be both a spiritual retreat and an easy beach holiday — often in the same day.",
         image="/images/bali.jpg", best_time="April to October", ideal_duration="6 to 8 days",
         highlights=["Tegallalang rice terraces", "Uluwatu temple sunset", "Mount Batur sunrise trek", "Canggu beach clubs"],
         starting_price=54999),
    dict(slug="singapore", name="Singapore", region="Southeast Asia", country="Singapore", category="international",
         tagline="The easiest first international trip.",
         description="Gardens by the Bay, Sentosa, a hawker dinner that costs less than coffee at home. Singapore is compact, immaculate and endlessly convenient — a favourite for first-time family travellers.",
         image="/images/singapore.jpg", best_time="February to April", ideal_duration="4 to 5 days",
         highlights=["Gardens by the Bay", "Universal Studios Sentosa", "Singapore Flyer", "Hawker food trail"],
         starting_price=49999),
]

PACKAGES = [
    dict(id="pkg-kerala", slug="kerala-backwater-escape", name="Kerala Backwater Escape",
         destination="Kerala", destination_slug="kerala", region="South India", category="domestic",
         styles=["family", "beach"], style_label="Family & Beach",
         duration_days=5, duration_nights=4, price=18999,
         short_description="Houseboat nights in Alleppey, tea hills in Munnar and a quiet finish by the coast.",
         description="Five unhurried days through the best of Kerala: a night on a private houseboat drifting through the Alleppey backwaters, misty tea estates in Munnar, and Fort Kochi's café-lined lanes. Built for families and couples who want a slow, thoughtful introduction to the south.",
         image="/images/kerala.jpg", gallery=["/images/kerala.jpg", "/images/hero.jpg", "/images/why-us.jpg"],
         highlights=["Overnight private houseboat with all meals", "Munnar tea plantation and viewpoint tour", "Kathakali performance in Fort Kochi", "Ayurvedic massage ritual for two"],
         itinerary=itinerary([
             ("Arrival in Kochi & Fort Kochi wander", "Private transfer from Kochi airport, check in to a heritage hotel and spend the evening on the art café streets of Fort Kochi."),
             ("Kochi to Alleppey — board the houseboat", "A scenic drive to Alleppey with a stop at the beach, followed by an afternoon boarding and an overnight cruise through the backwaters."),
             ("Alleppey to Munnar", "Disembark after breakfast and climb into the Western Ghats, arriving in Munnar by late afternoon for a plantation walk."),
             ("Munnar tea country", "Sunrise at Top Station, a guided tea factory visit and a free afternoon for the local market."),
             ("Munnar to Kochi — departure", "A relaxed drive back to Kochi with time for final shopping before your onward flight."),
         ]),
         inclusions=["4 nights accommodation including 1 night on a private houseboat", "Daily breakfast and all houseboat meals", "Private air-conditioned vehicle with English-speaking driver", "All airport transfers and sightseeing as per itinerary", "Tea plantation visit and Kathakali performance tickets", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="3 nights heritage boutique hotel, 1 night premium private houseboat (deluxe cabin).",
         transport="Private air-conditioned sedan for 2 travellers, Innova for 3–6 travellers.",
         important_info=["Houseboat check-in is at 12:30 PM and check-out at 9:00 AM the following day.", "Munnar evenings can be cold — carry a light jacket between November and February.", "The itinerary can be reversed depending on houseboat availability."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.8, review_count=126,
         status="published", next_departure=d("2027-01-14")),
    dict(id="pkg-kashmir", slug="kashmir-paradise", name="Kashmir Paradise",
         destination="Kashmir", destination_slug="kashmir", region="North India", category="domestic",
         styles=["honeymoon", "mountain"], style_label="Honeymoon & Mountains",
         duration_days=6, duration_nights=5, price=29999,
         short_description="Srinagar shikara evenings, Gulmarg meadows and the valleys of Pahalgam.",
         description="Six days across the Kashmir valley with time to breathe: two nights on a dal houseboat, meadow mornings in Gulmarg, and the pine-lined valleys of Pahalgam. A favourite for honeymooners and photographers chasing the chinar season.",
         image="/images/kashmir.jpg", gallery=["/images/kashmir.jpg", "/images/ooty.jpg", "/images/why-us.jpg"],
         highlights=["Private shikara ride at sunset on Dal Lake", "Gulmarg gondola phase 1 & 2", "Betaab and Aru valley day trip", "Mughal garden and old city heritage walk"],
         itinerary=itinerary([
             ("Arrive Srinagar — Dal Lake", "Airport pickup, check in to a deluxe houseboat and take a gentle evening shikara ride."),
             ("Srinagar — Mughal gardens & old city", "Visit Nishat and Shalimar gardens, then walk the old city with a local historian."),
             ("Srinagar to Gulmarg", "Drive through apple orchards to Gulmarg for the afternoon gondola ride and meadow walks."),
             ("Gulmarg to Pahalgam", "Cross the saffron fields of Pampore and settle into Pahalgam with an evening by the Lidder river."),
             ("Pahalgam valleys", "A day trip to Betaab and Aru valley with time for a riverside picnic lunch."),
             ("Pahalgam to Srinagar — departure", "Return to Srinagar with a stop at a pashmina workshop before your flight home."),
         ]),
         inclusions=["5 nights accommodation (2 nights deluxe houseboat, 3 nights hotels)", "Daily breakfast and dinner", "Private vehicle with driver for all transfers and sightseeing", "Shikara ride, gondola phase 1 & 2 tickets", "Local guide in Srinagar old city", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="2 nights deluxe houseboat on Dal Lake, 3 nights 4-star hotels in Gulmarg and Pahalgam.",
         transport="Private air-conditioned vehicle suitable for hill driving.",
         important_info=["Gondola rides are weather dependent; tickets are rebooked where possible.", "Carry valid photo ID for all checkpoints in Kashmir.", "Gulmarg and Pahalgam nights are cold through the year — pack warm layers."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.9, review_count=94,
         status="published", next_departure=d("2027-01-22")),
    dict(id="pkg-dubai", slug="dubai-discovery", name="Dubai Discovery",
         destination="Dubai", destination_slug="dubai", region="Middle East", category="international",
         styles=["family"], style_label="Family & City",
         duration_days=5, duration_nights=4, price=42999,
         short_description="Burj Khalifa, desert safari and a dhow dinner on the Marina.",
         description="A crisp five-day introduction to Dubai built for families: the Burj Khalifa observation deck at golden hour, a red-dune desert safari, a Marina dhow dinner and a full day at the waterpark of your choice.",
         image="/images/dubai.jpg", gallery=["/images/dubai.jpg", "/images/singapore.jpg", "/images/about.jpg"],
         highlights=["Burj Khalifa level 124/125 timed entry", "Red-dune desert safari with BBQ dinner", "Dubai Marina dhow dinner cruise", "Old Dubai souks and abra ride"],
         itinerary=itinerary([
             ("Arrive Dubai", "Meet and greet at Dubai International, private transfer to your hotel and an evening at leisure."),
             ("City tour & Burj Khalifa", "Half-day city tour including the Frame and old Dubai, then Burj Khalifa at sunset followed by the fountain show."),
             ("Desert safari", "Free morning, then an afternoon dune drive with camel ride, performances and a BBQ dinner under the stars."),
             ("Marina day & dhow cruise", "A morning at leisure or optional waterpark, then an evening dhow dinner cruise along Dubai Marina."),
             ("Departure", "Breakfast and a private transfer to the airport for your flight home."),
         ]),
         inclusions=["4 nights 4-star hotel accommodation with breakfast", "Return airport transfers on private basis", "Dubai tourist visa processing (Indian passport holders)", "Burj Khalifa tickets, city tour and desert safari", "Dhow dinner cruise with transfers", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="4 nights in a 4-star city hotel (Deira or Bur Dubai) with breakfast.",
         transport="Private air-conditioned vehicle for all transfers and tours.",
         important_info=["Visa approval is at the discretion of UAE immigration and usually takes 3–5 working days.", "The desert safari involves moderate off-road driving; not recommended during pregnancy.", "City taxes are included in the quoted price."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.7, review_count=88,
         status="draft", next_departure=d("2027-02-05")),
    dict(id="pkg-bali", slug="bali-tropical-escape", name="Bali Tropical Escape",
         destination="Bali", destination_slug="bali", region="Southeast Asia", category="international",
         styles=["honeymoon", "beach"], style_label="Honeymoon & Beach",
         duration_days=6, duration_nights=5, price=54999,
         short_description="Ubud rice terraces, waterfall mornings and Uluwatu cliff sunsets.",
         description="Split your stay between the green heart of Ubud and the cliff-lined south coast. Rice terrace walks, a private waterfall morning, a floating breakfast and two slow days in Uluwatu — the Bali that people come back for.",
         image="/images/bali.jpg", gallery=["/images/bali.jpg", "/images/maldives.jpg", "/images/why-us.jpg"],
         highlights=["Private pool villa in Ubud for 3 nights", "Tegallalang rice terraces and Tirta Empul", "Uluwatu temple kecak fire dance at sunset", "Floating breakfast and couples spa session"],
         itinerary=itinerary([
             ("Arrive Denpasar — transfer to Ubud", "Private transfer into Ubud through the craft villages, with an evening at leisure in your pool villa."),
             ("Ubud countryside", "Morning at Tegallalang rice terraces, a coffee plantation stop and afternoon at the Ubud palace and market."),
             ("Waterfall day", "Explore Tegenungan and Tibumana waterfalls with a private guide, returning for a couples spa session."),
             ("Ubud to Uluwatu", "Scenic transfer south, check in to a cliffside resort and head to Uluwatu temple for the kecak fire dance."),
             ("Uluwatu at leisure", "A slow day with a floating breakfast, beach time at Padang Padang and a sunset seafood dinner."),
             ("Departure", "A relaxed morning before your private transfer to Denpasar airport."),
         ]),
         inclusions=["5 nights accommodation including 3 nights in a private pool villa", "Daily breakfast and one floating breakfast", "Private airport transfers and inter-area transfers", "Private guide for the Ubud and waterfall days", "Uluwatu temple entry and kecak dance tickets", "Couples spa session (60 minutes)", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="3 nights private pool villa in Ubud, 2 nights cliffside resort in Uluwatu.",
         transport="Private air-conditioned vehicle with English-speaking guide for tours.",
         important_info=["Bali's visa on arrival fee is payable in local currency at the airport and is not included.", "Watersports and Mount Batur trekking can be added on request.", "Temple visits require modest clothing — sarongs are provided at the gate."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.8, review_count=112,
         status="published", next_departure=d("2027-02-12")),
    dict(id="pkg-ooty", slug="ooty-hill-retreat", name="Ooty Hill Retreat",
         destination="Ooty", destination_slug="ooty", region="Nilgiris, South India", category="domestic",
         styles=["family", "mountain"], style_label="Family & Hills",
         duration_days=3, duration_nights=2, price=9499,
         short_description="A short, cool break of tea gardens, lakes and the Nilgiri railway.",
         description="Three easy days in the Nilgiris for families and weekend travellers: the UNESCO toy train, botanical gardens, boating on Ooty lake and a Coonoor tea-estate drive — with cool evenings and no rush.",
         image="/images/ooty.jpg", gallery=["/images/ooty.jpg", "/images/why-us.jpg", "/images/kashmir.jpg"],
         highlights=["Nilgiri Mountain Railway toy train ride", "Botanical Gardens and Ooty lake boating", "Coonoor tea estate and Dolphin's Nose viewpoint", "One evening at a lakeside bonfire"],
         itinerary=itinerary([
             ("Arrive Coimbatore — transfer to Ooty", "Scenic 3-hour climb through forest and tea gardens, evening at leisure by the lake."),
             ("Ooty and Coonoor sightseeing", "Botanical Gardens, toy train section, and a Coonoor drive covering tea estates and viewpoints."),
             ("Departure", "Breakfast, a short stop at the Ooty market and transfer to Coimbatore airport."),
         ]),
         inclusions=["2 nights hotel accommodation with breakfast", "Private air-conditioned vehicle for all transfers and sightseeing", "Toy train tickets (subject to availability)", "Toy train and garden entry fees", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="2 nights 3-star hotel on Ooty's lake road with mountain-view rooms.",
         transport="Private sedan for 2–3 travellers, SUV for larger families.",
         important_info=["Toy train tickets are confirmed on availability and can be substituted with a road journey.", "Nights can be chilly — carry a warm layer.", "Weekend departures fill early; book at least 3 weeks ahead."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.6, review_count=57,
         status="published", next_departure=d("2027-01-16")),
    dict(id="pkg-singapore", slug="singapore-explorer", name="Singapore Explorer",
         destination="Singapore", destination_slug="singapore", region="Southeast Asia", category="international",
         styles=["family"], style_label="Family & City",
         duration_days=5, duration_nights=4, price=49999,
         short_description="Gardens by the Bay, Sentosa and a hawker food trail in one tidy city break.",
         description="Singapore in five well-paced days: Gardens by the Bay and the Supertree light show, a full day at Sentosa with Universal Studios, the Singapore Flyer and a hawker-centre food trail with a local host. Ideal for first-time international travellers.",
         image="/images/singapore.jpg", gallery=["/images/singapore.jpg", "/images/dubai.jpg", "/images/about.jpg"],
         highlights=["Gardens by the Bay and Supertree light show", "Universal Studios full-day pass", "Singapore Flyer and river bumboat ride", "Hawker food trail with a local host"],
         itinerary=itinerary([
             ("Arrive Singapore", "Airport transfer and a first evening stroll along Marina Bay."),
             ("City highlights", "Half-day city tour, Singapore Flyer, then Gardens by the Bay with the evening Supertree show."),
             ("Sentosa full day", "One-day Universal Studios pass with optional Wings of Time show in the evening."),
             ("Hawker trail & shopping", "A guided hawker lunch trail through Chinatown and Little India, then the evening at leisure."),
             ("Departure", "Hotel check-out and private transfer to Changi airport."),
         ]),
         inclusions=["4 nights 3.5-star hotel with breakfast", "Return airport transfers and central hotel location", "Gardens by the Bay conservatories and Flyer tickets", "Universal Studios one-day pass", "Half-day city tour and hawker food trail", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="4 nights in a centrally located 3.5-star hotel with breakfast.",
         transport="Private transfers plus MRT access from the hotel.",
         important_info=["Singapore visa processing for Indian passport holders is handled on request.", "Universal Studios ticket dates are fixed once issued.", "Attraction prices are included as per the itinerary and cannot be swapped."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.7, review_count=73,
         status="published", next_departure=d("2027-02-18")),
    dict(id="pkg-rajasthan", slug="rajasthan-royal-trail", name="Rajasthan Royal Trail",
         destination="Rajasthan", destination_slug="rajasthan", region="North India", category="domestic",
         styles=["heritage", "group"], style_label="Heritage & Culture",
         duration_days=7, duration_nights=6, price=34999,
         short_description="Jaipur, Jodhpur and Udaipur — forts by day, havelis by night.",
         description="Seven days across three royal cities. Forts before the crowds arrive, blue-city lanes in Jodhpur, a rooftop dinner over Lake Pichola and a desert evening on the way. A confident trip for travellers who love architecture, craft and colour.",
         image="/images/rajasthan.jpg", gallery=["/images/rajasthan.jpg", "/images/about.jpg", "/images/why-us.jpg"],
         highlights=["Amber Fort and Hawa Mahal at sunrise", "Mehrangarh Fort and Jodhpur blue city walk", "Udaipur lake palace and Pichola sunset boat", "Leather and textile workshop visits"],
         itinerary=itinerary([
             ("Arrive Jaipur", "Check in to a heritage haveli and spend the evening at a rooftop restaurant overlooking the old city."),
             ("Jaipur forts", "Early Amber Fort visit, City Palace, Jantar Mantar and the Hawa Mahal at golden hour."),
             ("Jaipur to Jodhpur", "Drive via Ajmer, arriving in the blue city for a sunset at Rai ka Bagh Palace."),
             ("Jodhpur", "Mehrangarh Fort with a historian, the blue city lanes and the clock-tower market."),
             ("Jodhpur to Udaipur", "A scenic drive with a stop at Ranakpur Jain temple, arriving in Udaipur by evening."),
             ("Udaipur", "City Palace, Jagdish temple, a Pichola sunset boat ride and a lakeside dinner."),
             ("Udaipur — departure", "A final morning at the art market before your transfer to the airport."),
         ]),
         inclusions=["6 nights heritage and boutique hotel accommodation with breakfast", "Private air-conditioned vehicle for all transfers and drives", "Local historians and guides in Jaipur, Jodhpur and Udaipur", "Monument entry fees as per itinerary", "Pichola sunset boat ride", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="Havelis and boutique hotels in Jaipur, Jodhpur and Udaipur (2 nights each).",
         transport="Private air-conditioned SUV with driver for all seven days.",
         important_info=["Long drives (Jaipur–Jodhpur, Jodhpur–Udaipur) take 5–6 hours including stops.", "Monument photography permits may carry a small extra fee.", "October to March is the most comfortable window; summers are hot."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.8, review_count=66,
         status="published", next_departure=d("2027-02-20")),
    dict(id="pkg-maldives", slug="maldives-overwater-retreat", name="Maldives Overwater Retreat",
         destination="Maldives", destination_slug="maldives", region="Indian Ocean", category="international",
         styles=["honeymoon", "beach"], style_label="Honeymoon & Luxury",
         duration_days=4, duration_nights=3, price=89999,
         short_description="Seaplane transfers, an overwater villa and a house reef with your name on it.",
         description="Four days that are almost entirely about the water. A scenic seaplane to your island, an overwater villa with a private deck, snorkelling on the house reef and one sandbank dinner arranged just for you.",
         image="/images/maldives.jpg", gallery=["/images/maldives.jpg", "/images/bali.jpg", "/images/why-us.jpg"],
         highlights=["Overwater villa with direct lagoon access", "Return seaplane transfers", "House-reef snorkelling with a guide", "Private sandbank dinner for two"],
         itinerary=itinerary([
             ("Arrive Malé — seaplane to the island", "Meet the resort team at Malé, board your seaplane and enjoy a welcome dinner on arrival."),
             ("Lagoon day", "Morning snorkelling on the house reef with a marine guide, afternoon at leisure on your villa deck."),
             ("Sandbank dinner", "A slow morning, a couples spa session and a private candle-lit dinner on a sandbank."),
             ("Departure", "Breakfast and a seaplane transfer back to Malé for your onward flight."),
         ]),
         inclusions=["3 nights overwater villa with breakfast and dinner", "Return seaplane transfers from Malé", "House-reef snorkelling equipment and guided session", "Private sandbank dinner for two", "Couples spa session (60 minutes)", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="3 nights overwater villa with direct lagoon access.",
         transport="Return seaplane transfers (daylight operations only).",
         important_info=["Seaplanes operate only during daylight hours — international flights should land before 3:00 PM.", "A green tax and resort conservation fee are collected at the resort.", "The sandbank dinner is weather dependent and rescheduled if needed."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.9, review_count=81,
         status="archived", next_departure=None),
    dict(id="pkg-goa", slug="goa-coastal-escape", name="Goa Coastal Escape",
         destination="Goa", destination_slug="goa", region="West India", category="domestic",
         styles=["beach", "group"], style_label="Beach & Groups",
         duration_days=4, duration_nights=3, price=14499,
         short_description="South Goa sands, a Latin Quarter walk and a slow sunset cruise.",
         description="Four relaxed days based in south Goa with a heritage walk through Fontainhas, a sunset cruise on the Mandovi and enough free time for the beach, cafés and a very long lunch.",
         image="/images/goa.jpg", gallery=["/images/goa.jpg", "/images/hero.jpg", "/images/maldives.jpg"],
         highlights=["Beachfront resort stay in south Goa", "Fontainhas heritage walk in Panjim", "Mandovi sunset river cruise", "Optional Dudhsagar or spice plantation day trip"],
         itinerary=itinerary([
             ("Arrive Goa", "Transfer to your beachfront resort with the evening free by the sea."),
             ("North Goa orientation", "Fontainhas heritage walk, Panjim's Latin Quarter and a Mandovi sunset cruise."),
             ("Beach day", "A slow day on the southern beaches with optional water sports and a shack lunch."),
             ("Departure", "Breakfast and a transfer to Dabolim or Mopa airport for your flight home."),
         ]),
         inclusions=["3 nights beachfront resort accommodation with breakfast", "Return airport transfers on private basis", "Half-day north Goa orientation tour with a local guide", "Mandovi sunset cruise tickets", "24/7 on-trip support from your Travel OS designer"],
         exclusions=COMMON_EXCLUSIONS,
         accommodation="3 nights beachfront resort in south Goa with breakfast.",
         transport="Private air-conditioned vehicle for transfers and the orientation tour.",
         important_info=["Water sports are payable locally and are weather dependent.", "Goa's peak season (December–January) carries a supplement — your designer will confirm at enquiry stage.", "Pickup can be arranged from Dabolim or Mopa airport."],
         cancellation_policy=COMMON_CANCELLATION, rating=4.6, review_count=64,
         status="published", next_departure=d("2027-01-12")),
]

# Dubai ships as a draft and Maldives as archived, matching the demo console.
# (Statuses are set explicitly on each package dict above.)

ENQUIRIES = [
    dict(id="ENQ-1064", customer_name="Ritu Deshmukh", email="ritu.d@example.com", phone="+91 98221 34012",
         package_name="Rajasthan Royal Trail", package_slug="rajasthan-royal-trail", destination="Rajasthan",
         travellers=6, travel_date=d("2027-02-14"), budget=210000,
         message="Group of 6 adults, all vegetarian meals required. Prefer heritage havelis over chain hotels.",
         status="new", source="concierge", created_at=dt("2026-12-24T07:52:00")),
    dict(id="ENQ-1063", customer_name="Neha Agarwal", email="neha.a@example.com", phone="+91 98765 11220",
         package_name="Bali Tropical Escape", package_slug="bali-tropical-escape", destination="Bali",
         travellers=2, travel_date=d("2027-02-10"), budget=150000,
         message="Honeymoon trip. Could you confirm whether the Ubud villa is a private pool villa with a valley view?",
         status="contacted", source="concierge", assigned_to="Riya Kapoor", created_at=dt("2026-12-24T09:04:00")),
    dict(id="ENQ-1062", customer_name="Karthik Subramanian", email="karthik.s@example.com", phone="+91 90031 55460",
         package_name="Maldives Overwater Retreat", package_slug="maldives-overwater-retreat", destination="Maldives",
         travellers=2, travel_date=d("2027-01-30"), budget=190000,
         message="Landing in Malé at 4:30 PM — can we still take the seaplane the same day?",
         status="quoted", source="whatsapp", assigned_to="Meghna Das", created_at=dt("2026-12-23T18:20:00")),
    dict(id="ENQ-1061", customer_name="Ananya Mehta", email="ananya.mehta@example.com", phone="+91 98200 11223",
         package_name="Kerala Backwater Escape", package_slug="kerala-backwater-escape", destination="Kerala",
         travellers=4, travel_date=d("2027-01-09"), budget=90000,
         message="Travelling with parents. Would prefer a ground-floor room in Munnar and a slower day 3.",
         status="converted", source="website", assigned_to="Riya Kapoor", created_at=dt("2026-12-12T11:05:00")),
    dict(id="ENQ-1060", customer_name="Farah Khan", email="farah.k@example.com", phone="+91 98450 99012",
         package_name="Singapore Explorer", package_slug="singapore-explorer", destination="Singapore",
         travellers=3, travel_date=d("2027-02-18"),
         message="First international trip with a 9-year-old. Is Universal Studios suitable for that age?",
         status="contacted", source="website", assigned_to="Meghna Das", created_at=dt("2026-12-22T16:40:00")),
    dict(id="ENQ-1059", customer_name="Sneha Pillai", email="sneha.p@example.com", phone="+91 97440 31288",
         package_name="Ooty Hill Retreat", package_slug="ooty-hill-retreat", destination="Ooty",
         travellers=2, travel_date=d("2027-01-16"),
         message="Weekend trip from Kochi. Could we get the toy train confirmed in advance?",
         status="quoted", source="website", assigned_to="Riya Kapoor", created_at=dt("2026-12-22T10:12:00")),
    dict(id="ENQ-1058", customer_name="Ishaan Verma", email="ishaan.t@example.com", phone="+91 99887 41236",
         package_name="Kashmir Paradise", package_slug="kashmir-paradise", destination="Kashmir",
         travellers=2, travel_date=d("2027-01-22"), budget=80000,
         message="Honeymoon in January — is Gulmarg too cold for the gondola?",
         status="new", source="concierge", created_at=dt("2026-12-21T20:30:00")),
    dict(id="ENQ-1057", customer_name="Sanjay Kulkarni", email="sanjay.k@example.com", phone="+91 99230 11678",
         package_name="Dubai Discovery", package_slug="dubai-discovery", destination="Dubai",
         travellers=4, travel_date=d("2027-02-05"),
         message="Family of four, two children (7 and 11). Looking for a hotel close to the metro.",
         status="converted", source="website", assigned_to="Aarav Sharma", created_at=dt("2026-12-19T09:50:00")),
    dict(id="ENQ-1056", customer_name="Deepak Joshi", email="deepak.j@example.com", phone="+91 99999 22140",
         package_name="Kerala Backwater Escape", package_slug="kerala-backwater-escape", destination="Kerala",
         travellers=2, travel_date=d("2026-12-28"),
         message="Looking for a last-minute December trip.",
         status="closed", source="phone", assigned_to="Meghna Das", created_at=dt("2026-12-17T14:15:00")),
    dict(id="ENQ-1055", customer_name="Priya Nair", email="priya.nair@example.com", phone="+91 99000 45561",
         package_name="Bali Tropical Escape", package_slug="bali-tropical-escape", destination="Bali",
         travellers=2, travel_date=d("2027-03-01"),
         message="We prefer a quieter trip — less touristy beaches and more nature.",
         status="converted", source="concierge", assigned_to="Riya Kapoor", created_at=dt("2026-12-14T12:30:00")),
]


def travellers(*items):
    return [
        {"id": f"T{i + 1}", "name": name, "type": ttype, "age": age}
        for i, (name, ttype, age) in enumerate(items)
    ]


BOOKINGS = [
    dict(id="BK-24072", package_name="Kerala Backwater Escape", package_slug="kerala-backwater-escape",
         destination="Kerala", image="/images/kerala.jpg", customer_name="Ananya Mehta",
         customer_email="ananya.mehta@example.com", customer_phone="+91 98200 11223",
         travel_date=d("2027-01-09"), created_at=dt("2026-12-12T11:05:00"), status="confirmed",
         travellers=travellers(
             ("Ananya Mehta", "adult", 32), ("Rohan Mehta", "adult", 34),
             ("Suresh Mehta", "adult", 64), ("Shobha Mehta", "adult", 61)),
         total_amount=75996, paid_amount=75996, payment_status="paid", supplier_status="confirmed",
         timeline=[
             {"status": "requested", "at": "2026-12-12T11:05:00", "note": "Booking request received from website.", "by": "System"},
             {"status": "pending_review", "at": "2026-12-12T11:40:00", "note": "Designer reviewed traveller details and hotel preferences.", "by": "Riya Kapoor"},
             {"status": "payment_pending", "at": "2026-12-12T15:20:00", "note": "Quotation shared, payment link sent.", "by": "Riya Kapoor"},
             {"status": "payment_verification", "at": "2026-12-13T09:10:00", "note": "Full payment of ₹75,996 received via UPI.", "by": "Finance"},
             {"status": "confirmed", "at": "2026-12-13T12:30:00", "note": "Payment verified and suppliers confirmed. Booking confirmed.", "by": "Aarav Sharma"},
         ],
         notes="Ground-floor room requested in Munnar. Houseboat confirmed for 10 Jan."),
    dict(id="BK-24071", package_name="Dubai Discovery", package_slug="dubai-discovery",
         destination="Dubai", image="/images/dubai.jpg", customer_name="Sanjay Kulkarni",
         customer_email="sanjay.k@example.com", customer_phone="+91 99230 11678",
         travel_date=d("2027-02-05"), created_at=dt("2026-12-19T09:55:00"), status="payment_verification",
         travellers=travellers(
             ("Sanjay Kulkarni", "adult", 41), ("Ashwini Kulkarni", "adult", 38),
             ("Mahesh Kulkarni", "child", 11), ("Anaya Kulkarni", "child", 7)),
         total_amount=171996, paid_amount=80000, payment_status="advance_paid", supplier_status="requested",
         timeline=[
             {"status": "requested", "at": "2026-12-19T09:55:00", "note": "Booking request received from website.", "by": "System"},
             {"status": "pending_review", "at": "2026-12-19T11:10:00", "note": "Reviewed visa eligibility and hotel shortlist.", "by": "Aarav Sharma"},
             {"status": "payment_pending", "at": "2026-12-20T10:00:00", "note": "Quotation shared for 4 travellers.", "by": "Aarav Sharma"},
             {"status": "payment_verification", "at": "2026-12-23T18:05:00", "note": "Advance of ₹80,000 received, awaiting bank confirmation.", "by": "Finance"},
         ],
         notes="Visa documents received for all four travellers."),
    dict(id="BK-24070", package_name="Bali Tropical Escape", package_slug="bali-tropical-escape",
         destination="Bali", image="/images/bali.jpg", customer_name="Priya Nair",
         customer_email="priya.nair@example.com", customer_phone="+91 99000 45561",
         travel_date=d("2027-03-01"), created_at=dt("2026-12-15T12:35:00"), status="confirmed",
         travellers=travellers(("Priya Nair", "adult", 29), ("Aditya Menon", "adult", 31)),
         total_amount=109998, paid_amount=109998, payment_status="paid", supplier_status="confirmed",
         timeline=[
             {"status": "requested", "at": "2026-12-15T12:35:00", "note": "Booking request received from concierge.", "by": "System"},
             {"status": "pending_review", "at": "2026-12-15T14:00:00", "note": "Villa availability checked with DMC.", "by": "Riya Kapoor"},
             {"status": "payment_pending", "at": "2026-12-16T10:20:00", "note": "Quotation shared.", "by": "Riya Kapoor"},
             {"status": "payment_verification", "at": "2026-12-16T17:45:00", "note": "Full payment received.", "by": "Finance"},
             {"status": "confirmed", "at": "2026-12-17T09:30:00", "note": "Suppliers confirmed, vouchers issued.", "by": "Rahul Verma"},
         ],
         notes=None),
    dict(id="BK-24069", package_name="Maldives Overwater Retreat", package_slug="maldives-overwater-retreat",
         destination="Maldives", image="/images/maldives.jpg", customer_name="Karthik Subramanian",
         customer_email="karthik.s@example.com", customer_phone="+91 90031 55460",
         travel_date=d("2027-01-30"), created_at=dt("2026-12-21T08:30:00"), status="payment_verification",
         travellers=travellers(("Karthik Subramanian", "adult", 35), ("Divya Subramanian", "adult", 33)),
         total_amount=179998, paid_amount=179998, payment_status="advance_paid", supplier_status="requested",
         timeline=[
             {"status": "requested", "at": "2026-12-21T08:30:00", "note": "Booking request received from WhatsApp.", "by": "System"},
             {"status": "pending_review", "at": "2026-12-21T10:00:00", "note": "Seaplane timing reviewed, speedboat alternative offered.", "by": "Meghna Das"},
             {"status": "payment_pending", "at": "2026-12-22T11:15:00", "note": "Quotation shared with speedboat transfer.", "by": "Meghna Das"},
             {"status": "payment_verification", "at": "2026-12-24T08:55:00", "note": "UPI screenshot uploaded, awaiting verification.", "by": "Finance"},
         ],
         notes=None),
    dict(id="BK-24068", package_name="Singapore Explorer", package_slug="singapore-explorer",
         destination="Singapore", image="/images/singapore.jpg", customer_name="Suresh Iyer",
         customer_email="suresh.iyer@example.com", customer_phone="+91 98400 22114",
         travel_date=d("2027-02-18"), created_at=dt("2026-12-20T13:20:00"), status="payment_pending",
         travellers=travellers(
             ("Suresh Iyer", "adult", 52), ("Latha Iyer", "adult", 49), ("Kavya Iyer", "adult", 22)),
         total_amount=149997, paid_amount=0, payment_status="unpaid", supplier_status="not_requested",
         timeline=[
             {"status": "requested", "at": "2026-12-20T13:20:00", "note": "Booking request received from website.", "by": "System"},
             {"status": "pending_review", "at": "2026-12-20T15:00:00", "note": "Checked Universal Studios availability for the requested dates.", "by": "Meghna Das"},
             {"status": "payment_pending", "at": "2026-12-22T09:45:00", "note": "Quotation shared, full payment requested to lock attraction dates.", "by": "Meghna Das"},
         ],
         notes=None),
    dict(id="BK-24066", package_name="Kashmir Paradise", package_slug="kashmir-paradise",
         destination="Kashmir", image="/images/kashmir.jpg", customer_name="Meera Krishnan",
         customer_email="meera.k@example.com", customer_phone="+91 98450 33412",
         travel_date=d("2027-01-22"), created_at=dt("2026-12-18T10:10:00"), status="confirmed",
         travellers=travellers(("Meera Krishnan", "adult", 45), ("Rajesh Krishnan", "adult", 47)),
         total_amount=59998, paid_amount=59998, payment_status="paid", supplier_status="confirmed",
         timeline=[
             {"status": "requested", "at": "2026-12-18T10:10:00", "note": "Booking request received from website.", "by": "System"},
             {"status": "payment_pending", "at": "2026-12-18T16:00:00", "note": "Quotation shared.", "by": "Aarav Sharma"},
             {"status": "payment_verification", "at": "2026-12-19T09:20:00", "note": "Payment received.", "by": "Finance"},
             {"status": "confirmed", "at": "2026-12-19T11:45:00", "note": "Houseboat and hotels confirmed.", "by": "Rahul Verma"},
         ],
         notes=None),
    dict(id="BK-24064", package_name="Goa Coastal Escape", package_slug="goa-coastal-escape",
         destination="Goa", image="/images/goa.jpg", customer_name="Vikram Singh",
         customer_email="vikram.singh@example.com", customer_phone="+91 98110 77235",
         travel_date=d("2027-01-12"), created_at=dt("2026-12-16T17:30:00"), status="pending_review",
         travellers=travellers(
             ("Vikram Singh", "adult", 38), ("Simran Kaur", "adult", 36), ("Kabir Singh", "child", 10)),
         total_amount=43497, paid_amount=0, payment_status="unpaid", supplier_status="not_requested",
         timeline=[
             {"status": "requested", "at": "2026-12-16T17:30:00", "note": "Booking request received from website.", "by": "System"},
             {"status": "pending_review", "at": "2026-12-17T09:15:00", "note": "Awaiting beachfront resort availability for 12 Jan.", "by": "Rahul Verma"},
         ],
         notes="Traveller requested a child-friendly pool area."),
    dict(id="BK-24061", package_name="Ooty Hill Retreat", package_slug="ooty-hill-retreat",
         destination="Ooty", image="/images/ooty.jpg", customer_name="Sneha Pillai",
         customer_email="sneha.p@example.com", customer_phone="+91 97440 31288",
         travel_date=d("2027-01-16"), created_at=dt("2026-12-13T19:40:00"), status="requested",
         travellers=travellers(("Sneha Pillai", "adult", 30), ("Vivek Pillai", "adult", 32)),
         total_amount=18998, paid_amount=0, payment_status="unpaid", supplier_status="not_requested",
         timeline=[
             {"status": "requested", "at": "2026-12-13T19:40:00", "note": "Booking request received from website.", "by": "System"},
         ],
         notes=None),
    dict(id="BK-24058", package_name="Rajasthan Royal Trail", package_slug="rajasthan-royal-trail",
         destination="Rajasthan", image="/images/rajasthan.jpg", customer_name="Meera Krishnan",
         customer_email="meera.k@example.com", customer_phone="+91 98450 33412",
         travel_date=d("2027-02-20"), created_at=dt("2026-12-10T10:05:00"), status="cancelled",
         travellers=travellers(("Meera Krishnan", "adult", 45), ("Rajesh Krishnan", "adult", 47)),
         total_amount=69998, paid_amount=20000, payment_status="refund_due", supplier_status="not_requested",
         timeline=[
             {"status": "requested", "at": "2026-12-10T10:05:00", "note": "Booking request received from website.", "by": "System"},
             {"status": "payment_pending", "at": "2026-12-10T13:20:00", "note": "Quotation shared.", "by": "Riya Kapoor"},
             {"status": "cancelled", "at": "2026-12-17T11:00:00", "note": "Cancelled by customer due to date change. Refund requested.", "by": "Riya Kapoor"},
         ],
         notes=None),
    dict(id="BK-24051", package_name="Kerala Backwater Escape", package_slug="kerala-backwater-escape",
         destination="Kerala", image="/images/kerala.jpg", customer_name="Daniel Fernandes",
         customer_email="daniel.f@example.com", customer_phone="+91 98600 20017",
         travel_date=d("2026-12-20"), created_at=dt("2026-12-01T10:00:00"), status="refunded",
         travellers=travellers(("Daniel Fernandes", "adult", 40), ("Maria Fernandes", "adult", 39)),
         total_amount=37998, paid_amount=37998, payment_status="refund_due", supplier_status="confirmed",
         timeline=[
             {"status": "confirmed", "at": "2026-12-03T10:00:00", "note": "Booking confirmed after payment.", "by": "Aarav Sharma"},
             {"status": "cancelled", "at": "2026-12-18T09:00:00", "note": "Cancelled by customer — force majeure.", "by": "Meghna Das"},
             {"status": "refunded", "at": "2026-12-23T17:35:00", "note": "Full refund processed to original payment method.", "by": "Finance"},
         ],
         notes=None),
]

PAYMENTS = [
    dict(id="PAY-8120", booking_id="BK-24072", customer_name="Ananya Mehta", amount=75996, method="upi",
         reference="UPI-41286620934", status="verified", received_at=dt("2026-12-13T09:10:00")),
    dict(id="PAY-8124", booking_id="BK-24071", customer_name="Sanjay Kulkarni", amount=80000, method="netbanking",
         reference="NEFT-HDFC-88213", status="pending", received_at=dt("2026-12-23T18:05:00")),
    dict(id="PAY-8126", booking_id="BK-24069", customer_name="Karthik Subramanian", amount=179998, method="upi",
         reference="UPI-98127740022", status="pending", received_at=dt("2026-12-24T08:55:00")),
    dict(id="PAY-8112", booking_id="BK-24070", customer_name="Priya Nair", amount=109998, method="card",
         reference="CARD-4412-9981", status="verified", received_at=dt("2026-12-16T17:45:00")),
    dict(id="PAY-8101", booking_id="BK-24066", customer_name="Meera Krishnan", amount=59998, method="upi",
         reference="UPI-22011400992", status="verified", received_at=dt("2026-12-19T09:20:00")),
    dict(id="PAY-8088", booking_id="BK-24058", customer_name="Meera Krishnan", amount=20000, method="card",
         reference="CARD-1190-3320", status="verified", received_at=dt("2026-12-10T14:00:00")),
    dict(id="PAY-8071", booking_id="BK-24051", customer_name="Daniel Fernandes", amount=37998, method="bank_transfer",
         reference="NEFT-ICICI-4471", status="verified", received_at=dt("2026-12-03T09:30:00")),
    dict(id="PAY-8128", booking_id="BK-24064", customer_name="Vikram Singh", amount=43497, method="card",
         reference="CARD-AUTH-1290", status="failed", received_at=dt("2026-12-23T20:14:00")),
]

REFUNDS = [
    dict(id="RF-302", booking_id="BK-24051", customer_name="Daniel Fernandes", amount=37998,
         reason="Force majeure — cyclone warning", status="processed", requested_at=dt("2026-12-18T09:30:00")),
    dict(id="RF-305", booking_id="BK-24058", customer_name="Meera Krishnan", amount=18500,
         reason="Customer cancelled 60 days before departure (planning fee deducted)", status="approved",
         requested_at=dt("2026-12-17T11:10:00")),
    dict(id="RF-306", booking_id="BK-24064", customer_name="Vikram Singh", amount=43497,
         reason="Duplicate authorisation on failed card attempt", status="requested",
         requested_at=dt("2026-12-23T20:30:00")),
    dict(id="RF-299", booking_id="BK-23988", customer_name="Nikhil Bansal", amount=12000,
         reason="Hotel category downgrade on arrival", status="processed", requested_at=dt("2026-12-04T13:20:00")),
    dict(id="RF-296", booking_id="BK-23961", customer_name="Aparna Sen", amount=24998,
         reason="Requested within cooling-off window", status="rejected", requested_at=dt("2026-11-28T10:05:00")),
]

LEADS = [
    dict(id="LD-2401", name="Neha Agarwal", email="neha.a@example.com", phone="+91 98765 11220",
         interest="Bali Tropical Escape", stage="proposal", value=219996, owner="Riya Kapoor", created_at=dt("2026-12-20")),
    dict(id="LD-2402", name="Karthik Subramanian", email="karthik.s@example.com", phone="+91 90031 55460",
         interest="Maldives Overwater Retreat", stage="negotiation", value=179998, owner="Riya Kapoor", created_at=dt("2026-12-19")),
    dict(id="LD-2403", name="Ishaan & Tanya", email="ishaan.t@example.com", phone="+91 99887 41236",
         interest="Kashmir Paradise", stage="qualified", value=59998, owner="Aarav Sharma", created_at=dt("2026-12-18")),
    dict(id="LD-2404", name="Ritu Deshmukh", email="ritu.d@example.com", phone="+91 98221 34012",
         interest="Rajasthan Royal Trail", stage="new", value=139996, owner="Unassigned", created_at=dt("2026-12-18")),
    dict(id="LD-2405", name="Sanjay Kulkarni", email="sanjay.k@example.com", phone="+91 99230 11678",
         interest="Dubai Discovery", stage="won", value=171996, owner="Aarav Sharma", created_at=dt("2026-12-15")),
    dict(id="LD-2406", name="Farah Khan", email="farah.k@example.com", phone="+91 98450 99012",
         interest="Singapore Explorer", stage="qualified", value=149997, owner="Meghna Das", created_at=dt("2026-12-14")),
    dict(id="LD-2407", name="Deepak Joshi", email="deepak.j@example.com", phone="+91 99999 22140",
         interest="Kerala Backwater Escape", stage="lost", value=75996, owner="Meghna Das", created_at=dt("2026-12-11")),
    dict(id="LD-2408", name="Sneha Pillai", email="sneha.p@example.com", phone="+91 97440 31288",
         interest="Ooty Hill Retreat", stage="proposal", value=37996, owner="Riya Kapoor", created_at=dt("2026-12-10")),
]


def _messages(*items):
    return [
        {"id": mid, "from": sender, "text": text, "at": at}
        for mid, sender, text, at in items
    ]


CONVERSATIONS = [
    dict(id="CNV-3041", customer_name="Neha Agarwal", phone="+91 98765 11220", channel="web",
         subject="Bali honeymoon — villa upgrade question", status="needs_human", assigned_to=None,
         waiting_since=dt("2026-12-24T09:12:00"),
         messages=_messages(
             ("m1", "customer", "Hi, we are planning a honeymoon in Bali for February. Do the Ubud pool villas have a private pool or is it shared?", "2026-12-24T09:04:00"),
             ("m2", "ai", "Welcome to Travel OS! Our Bali Tropical Escape includes 3 nights in a private pool villa in Ubud. A travel designer can confirm the exact villa options and availability for your dates.", "2026-12-24T09:05:00"),
             ("m3", "customer", "Could we upgrade to a villa with a valley view? Budget is around ₹75,000 per person.", "2026-12-24T09:11:00"),
         )),
    dict(id="CNV-3038", customer_name="Karthik Subramanian", phone="+91 90031 55460", channel="whatsapp",
         subject="Maldives seaplane timing for late flight", status="with_staff", assigned_to="Meghna Das",
         waiting_since=dt("2026-12-24T08:40:00"),
         messages=_messages(
             ("m1", "customer", "Our flight lands in Malé at 4:30 PM. Will we still be able to take the seaplane the same day?", "2026-12-24T08:42:00"),
             ("m2", "staff", "Hi Karthik, seaplanes stop after 3:00 PM, so we would book a speedboat transfer or an overnight stop in Malé. Let me confirm both options and the cost difference for you.", "2026-12-24T08:51:00"),
             ("m3", "customer", "Speedboat sounds good. Please send the difference, and if possible a day room for the return leg.", "2026-12-24T09:02:00"),
         )),
    dict(id="CNV-3035", customer_name="Ritu Deshmukh", phone="+91 98221 34012", channel="web",
         subject="Rajasthan group of 6 — vegetarian meals", status="needs_human", assigned_to=None,
         waiting_since=dt("2026-12-24T07:55:00"),
         messages=_messages(
             ("m1", "customer", "We are 6 adults travelling to Rajasthan in February. Can all hotels provide pure vegetarian meals?", "2026-12-24T07:52:00"),
             ("m2", "ai", "Most of our Rajasthan hotels offer vegetarian menus and can note the requirement during booking. I am handing this to a travel designer to confirm each property.", "2026-12-24T07:54:00"),
         )),
    dict(id="CNV-3029", customer_name="Suresh Iyer", phone="+91 98400 22114", channel="web",
         subject="Singapore visa documents", status="ai_handling", assigned_to=None,
         waiting_since=dt("2026-12-24T07:22:00"),
         messages=_messages(
             ("m1", "customer", "What documents do we need for the Singapore visa?", "2026-12-24T07:18:00"),
             ("m2", "ai", "For Indian passport holders we usually need a valid passport, photographs, proof of funds and confirmed flights and stays. A designer can share the exact checklist once your dates are confirmed.", "2026-12-24T07:20:00"),
         )),
    dict(id="CNV-3022", customer_name="Arjun Rao", phone="+91 90000 71129", channel="whatsapp",
         subject="Bali — surfing lessons for beginners", status="resolved", assigned_to="Meghna Das",
         waiting_since=dt("2026-12-23T15:10:00"),
         messages=_messages(
             ("m1", "customer", "Do you also book beginner surf lessons in Bali?", "2026-12-23T15:05:00"),
             ("m2", "staff", "Yes, we can add a lesson package for beginners in Canggu. I have emailed the pricing and it is ready to add to your itinerary.", "2026-12-23T15:22:00"),
             ("m3", "customer", "Perfect, thank you!", "2026-12-23T15:29:00"),
         )),
]

DEPARTURES = [
    dict(id="DEP-501", package_name="Kerala Backwater Escape", package_slug="kerala-backwater-escape",
         departure_date=d("2027-01-09"), seats_total=16, seats_booked=16, status="sold_out", price=18999),
    dict(id="DEP-502", package_name="Kerala Backwater Escape", package_slug="kerala-backwater-escape",
         departure_date=d("2027-01-23"), seats_total=16, seats_booked=11, status="filling_fast", price=18999),
    dict(id="DEP-503", package_name="Kashmir Paradise", package_slug="kashmir-paradise",
         departure_date=d("2027-01-22"), seats_total=14, seats_booked=8, status="open", price=29999),
    dict(id="DEP-504", package_name="Dubai Discovery", package_slug="dubai-discovery",
         departure_date=d("2027-02-05"), seats_total=20, seats_booked=14, status="filling_fast", price=42999),
    dict(id="DEP-505", package_name="Bali Tropical Escape", package_slug="bali-tropical-escape",
         departure_date=d("2027-02-12"), seats_total=12, seats_booked=6, status="open", price=54999),
    dict(id="DEP-506", package_name="Ooty Hill Retreat", package_slug="ooty-hill-retreat",
         departure_date=d("2027-01-16"), seats_total=18, seats_booked=5, status="open", price=9499),
    dict(id="DEP-507", package_name="Singapore Explorer", package_slug="singapore-explorer",
         departure_date=d("2027-02-18"), seats_total=20, seats_booked=20, status="sold_out", price=49999),
    dict(id="DEP-508", package_name="Rajasthan Royal Trail", package_slug="rajasthan-royal-trail",
         departure_date=d("2027-02-20"), seats_total=14, seats_booked=9, status="open", price=34999),
    dict(id="DEP-509", package_name="Maldives Overwater Retreat", package_slug="maldives-overwater-retreat",
         departure_date=d("2027-01-30"), seats_total=8, seats_booked=4, status="open", price=89999),
    dict(id="DEP-510", package_name="Goa Coastal Escape", package_slug="goa-coastal-escape",
         departure_date=d("2027-01-12"), seats_total=24, seats_booked=0, status="closed", price=14499),
]

SUPPLIERS = [
    dict(id="SUP-01", name="Backwater Voyages", type="DMC", region="Kerala",
         contact="ops@backwatervoyages.example", confirmations_pending=1, status="active"),
    dict(id="SUP-02", name="Himalaya Valley Stays", type="Hotel", region="Kashmir",
         contact="reservations@hvstays.example", confirmations_pending=2, status="active"),
    dict(id="SUP-03", name="Gulf Incoming Travel", type="DMC", region="Dubai",
         contact="bookings@gulftravel.example", confirmations_pending=1, status="active"),
    dict(id="SUP-04", name="Island Escapes DMC", type="DMC", region="Maldives",
         contact="desk@islandescapes.example", confirmations_pending=1, status="active"),
    dict(id="SUP-05", name="Nilgiri Transfers", type="Transport", region="Tamil Nadu",
         contact="+91 94400 22110", confirmations_pending=0, status="active"),
    dict(id="SUP-06", name="Heritage Roads India", type="Transport", region="Rajasthan",
         contact="+91 98290 41120", confirmations_pending=1, status="paused"),
]

STAFF = [
    dict(id="STF-01", name="Aarav Sharma", role="Sales Manager", email="aarav@travelos.example",
         open_items=6, status="online"),
    dict(id="STF-02", name="Riya Kapoor", role="Travel Designer", email="riya@travelos.example",
         open_items=9, status="online"),
    dict(id="STF-03", name="Meghna Das", role="Support Executive", email="meghna@travelos.example",
         open_items=4, status="away"),
    dict(id="STF-04", name="Rahul Verma", role="Operations", email="rahul@travelos.example",
         open_items=7, status="online"),
    dict(id="STF-05", name="Lycho Admin", role="Administrator", email="admin@lychosolutions.example",
         open_items=0, status="offline"),
]

NOTIFICATIONS = [
    dict(id="NTF-01", title="New enquiry assigned to you",
         body="Ritu Deshmukh — Rajasthan Royal Trail, 6 travellers, February 2027.",
         kind="enquiry", read=False, at=dt("2026-12-24T09:20:00")),
    dict(id="NTF-02", title="Human handover requested",
         body="Neha Agarwal asked about a villa upgrade in Bali and is waiting for a designer.",
         kind="handover", read=False, at=dt("2026-12-24T09:12:00")),
    dict(id="NTF-03", title="Payment proof uploaded",
         body="Karthik Subramanian uploaded a UPI screenshot for booking BK-24069.",
         kind="payment", read=False, at=dt("2026-12-24T08:55:00")),
    dict(id="NTF-04", title="Supplier confirmation pending",
         body="Himalaya Valley Stays has two pending confirmations for January departures.",
         kind="booking", read=True, at=dt("2026-12-24T08:10:00")),
    dict(id="NTF-05", title="Refund approved",
         body="Refund RF-302 for booking BK-24051 has been processed by accounts.",
         kind="payment", read=True, at=dt("2026-12-23T17:40:00")),
    dict(id="NTF-06", title="Scheduled report ready",
         body="The weekly enquiry-to-booking report is ready to review in Reports.",
         kind="system", read=True, at=dt("2026-12-23T09:00:00")),
]

PRICING_RULES = [
    dict(id="PRC-01", name="Base planning margin", scope="All packages", adjustment="+12%",
         active=True, note="Applied to supplier cost before taxes.", position=1),
    dict(id="PRC-02", name="Peak season uplift", scope="Departed 20 Dec – 5 Jan", adjustment="+18%",
         active=True, note="Overrides the base margin during festive travel dates.", position=2),
    dict(id="PRC-03", name="Long-stay discount", scope="7 nights or more", adjustment="−5%",
         active=True, note="Applied after margin, before taxes.", position=3),
    dict(id="PRC-04", name="Group booking discount", scope="6+ travellers", adjustment="−7%",
         active=True, note="One discount per booking.", position=4),
    dict(id="PRC-05", name="Honeymoon bundle", scope="Honeymoon tagged packages", adjustment="+₹4,500",
         active=False, note="Adds a curated décor and dinner bundle.", position=5),
]

# Login accounts. These are seed-only demo credentials — change them before
# exposing the deployment. Documented in backend/README.md.
ACCOUNTS = [
    dict(public_id="CUS-1001", name="Travel OS Admin", email="admin@travelos.example",
         phone="+91 90000 00001", password="Admin@12345", role="admin"),
    dict(public_id="CUS-1002", name="Aarav Sharma", email="aarav@travelos.example",
         phone="+91 90000 00002", password="Staff@12345", role="staff"),
    dict(public_id="CUS-1042", name="Ananya Mehta", email="ananya.mehta@example.com",
         phone="+91 98200 11223", password="Demo@12345", role="customer", city="Pune",
         dietary="Vegetarian", pace="Relaxed", room_preference="High floor or ground floor, quiet side",
         communications="WhatsApp and email"),
    dict(public_id="CUS-1039", name="Suresh Iyer", email="suresh.iyer@example.com",
         phone="+91 98400 22114", password="Demo@12345", role="customer", city="Chennai"),
    dict(public_id="CUS-1031", name="Priya Nair", email="priya.nair@example.com",
         phone="+91 99000 45561", password="Demo@12345", role="customer", city="Bengaluru"),
    dict(public_id="CUS-1024", name="Vikram Singh", email="vikram.singh@example.com",
         phone="+91 98110 77235", password="Demo@12345", role="customer", city="Delhi"),
    dict(public_id="CUS-1018", name="Fatima Sheikh", email="fatima.sheikh@example.com",
         phone="+91 98330 60041", password="Demo@12345", role="customer", city="Mumbai"),
    dict(public_id="CUS-1007", name="Arjun Rao", email="arjun.rao@example.com",
         phone="+91 90000 71129", password="Demo@12345", role="customer", city="Hyderabad"),
    dict(public_id="CUS-0995", name="Meera Krishnan", email="meera.k@example.com",
         phone="+91 98450 33412", password="Demo@12345", role="customer", city="Kochi"),
    dict(public_id="CUS-0986", name="Daniel Fernandes", email="daniel.f@example.com",
         phone="+91 98600 20017", password="Demo@12345", role="customer", city="Panaji"),
]

DEFAULT_SETTINGS = {
    "organisation": {
        "brand": "Travel OS", "legal": "Lycho Solutions",
        "email": "yourcompany@travelos.in", "phone": "1234567890",
        "currency": "INR", "gstin": "",
    },
    "notifications": {
        "newEnquiry": True, "paymentProof": True, "handover": True,
        "dailyDigest": False, "supplierConfirmations": True,
    },
    "booking": {
        "advancePercent": "25", "balanceDaysBefore": "10",
        "holdMinutes": "30", "autoArchive": False,
    },
    "ai": {
        "systemPrompt": "You are the Travel OS Concierge. Help travellers explore destinations, travel styles and budgets using only the packages in the Travel OS catalogue. Never confirm availability or promise a price. Recommend at most three packages per reply and offer a handover to a human designer whenever a question needs judgement.",
        "greeting": "Hello! Welcome to Travel OS. Where would you love to travel next?",
        "handoverOnNegative": True, "offerWhatsapp": True,
        "recommendPackages": True, "autoAssign": False,
    },
}


def run(db) -> None:
    for data in DESTINATIONS:
        db.add(Destination(**data))
    for data in PACKAGES:
        db.add(Package(**data))

    email_to_id = {}
    for account in ACCOUNTS:
        password = account.pop("password")
        user = User(password_hash=hash_password(password), **account)
        db.add(user)
        db.flush()
        email_to_id[user.email] = user.id

    for data in ENQUIRIES:
        customer_id = email_to_id.get(data["email"])
        db.add(Enquiry(reference=data["id"], customer_id=customer_id, **data))
    for data in BOOKINGS:
        customer_id = email_to_id.get(data["customer_email"])
        db.add(Booking(customer_id=customer_id, **data))
    for data in PAYMENTS:
        db.add(Payment(**data))
    for data in REFUNDS:
        db.add(Refund(**data))
    for data in LEADS:
        db.add(Lead(customer_id=email_to_id.get(data["email"]), **data))
    for data in CONVERSATIONS:
        db.add(Conversation(**data))
    for data in DEPARTURES:
        db.add(Departure(**data))
    for data in SUPPLIERS:
        db.add(Supplier(**data))
    for data in STAFF:
        db.add(StaffMember(**data))
    for data in NOTIFICATIONS:
        db.add(Notification(**data))
    for data in PRICING_RULES:
        db.add(PricingRule(**data))
    for key, value in DEFAULT_SETTINGS.items():
        db.add(Setting(key=key, value=value))

    db.commit()
