// Browser global mirror of Cellio Universal 12-Category PDP Schemas
// Matches cellio-business/src/data/pdpSchemas.js 1:1 — zero drift across Consumer & Business apps.
(function () {
  const DEVICE_CONDITIONS = {
    factory_sealed: { id: 'factory_sealed', label: 'Brand New — Factory Sealed', short: 'Factory Sealed', tone: 'green', isNew: true },
    open_box: { id: 'open_box', label: 'Brand New — Open Box', short: 'Open Box', tone: 'blue', isNew: true },
    display_unit: { id: 'display_unit', label: 'Display Unit (Store Demo)', short: 'Display Unit', tone: 'amber', isNew: false },
    repick: { id: 'repick', label: 'RePick — Previously Owned', short: 'RePick', tone: 'amber', isNew: false },
    refurbished_doc: { id: 'refurbished_doc', label: 'Refurbished (Documented)', short: 'Refurbished', tone: 'slate', isNew: false },
  };

  const CATEGORIES = [
    { id: 'smartphone', label: 'Smartphones', hasBattery: true, waterCaveat: true, hygieneNote: false, highlights: ['Processor', 'Display', 'Camera', 'RAM & Storage', 'Battery', 'Charging'],
      repickChecks: ['Battery health','Battery cycle count','Display & touch','Dead pixels','Display burn-in','Screen scratches','Front camera','Rear cameras','Flash','Face ID / face unlock','Fingerprint sensor','Speakers','Microphones','Vibration motor','Buttons','SIM detection','Mobile network','Wi-Fi','Bluetooth','NFC','Charging port','Wireless charging','Proximity sensor','Ambient light sensor','Physical frame condition','Water damage observations','Repair history check','Replacement parts check','Activation Lock / FRP status','MDM status','Ownership evidence'] },
    { id: 'feature_phone', label: 'Feature Phones', hasBattery: true, waterCaveat: false, hygieneNote: false, highlights: ['Network', 'Battery', 'Display', 'SIM Slots', 'Torch / Radio', 'Charging'],
      repickChecks: ['Keypad buttons','Display clarity','Battery swelling check','Charging port','Speaker & earpiece','Microphone','SIM slot detection','Mobile network','Body condition','Ownership evidence'] },
    { id: 'laptop', label: 'Laptops', hasBattery: true, waterCaveat: false, hygieneNote: false, highlights: ['Processor (CPU)', 'Graphics (GPU)', 'RAM', 'SSD Storage', 'Display', 'Battery'],
      repickChecks: ['Battery cycle count','Battery health','Design & full charge capacity','SSD / HDD health','Storage errors','RAM functionality','CPU functionality','GPU functionality','Temperature measurements','Cooling fan condition','Heating observations','Display condition','Dead pixels','Backlight condition','Keyboard','Trackpad','Hinge condition','Body damage','Webcam','Microphone','Speakers','USB ports','HDMI / display output','Wi-Fi','Bluetooth','Charging','Charger condition','Repair history check','BIOS / firmware lock status','Activation / MDM lock','OS activation status','Ownership evidence'] },
    { id: 'tablet', label: 'Tablets', hasBattery: true, waterCaveat: false, hygieneNote: false, highlights: ['Display', 'Processor', 'RAM & Storage', 'Battery', 'Connectivity', 'Stylus'],
      repickChecks: ['Display condition','Touch response','Dead pixels','Screen marks','Pressure marks','Display bending / deformation','Battery health','Charging functionality','Cameras','Speakers','Microphone','Stylus functionality','Keyboard accessory functionality','Wi-Fi','Cellular connectivity','Account lock status','Repair history check'] },
    { id: 'smartwatch', label: 'Smartwatches', hasBattery: true, waterCaveat: true, hygieneNote: true, highlights: ['Case Size', 'Display', 'Battery Life', 'Sensors', 'Connectivity', 'Water Rating'],
      repickChecks: ['Display condition','Touch response','Battery condition','Charging','Heart rate sensor','GPS functionality','Buttons','Digital crown','Speaker','Microphone','Bluetooth pairing','Strap condition','Body scratches','Account / pairing lock status','Repair history check'] },
    { id: 'earbuds', label: 'Earbuds & Headphones', hasBattery: true, waterCaveat: false, hygieneNote: true, highlights: ['Driver', 'ANC', 'Battery Life', 'Codecs', 'Bluetooth', 'Water Rating'],
      repickChecks: ['Left earbud functionality','Right earbud functionality','Audio balance','Sound distortion','Microphone','Noise cancellation','Transparency mode','Touch controls','Bluetooth pairing','Earbud battery condition','Charging case condition','Charging contacts','Charging port','Physical damage','Cleaning & hygiene status','Ear tip condition','Included accessories'] },
    { id: 'gaming_console', label: 'Gaming Consoles', hasBattery: false, waterCaveat: false, hygieneNote: false, highlights: ['Storage', 'Output', 'Refresh Rate', 'Disc / Digital', 'Controller', 'Connectivity'],
      repickChecks: ['Boot functionality','Game loading','Disc drive','Storage health','Controller drift','Controller buttons','Controller charging','HDMI output','USB ports','Wi-Fi / Ethernet','Cooling fan noise','Overheating check','Account lock / ban status','Physical body condition','Included cables','Repair history check'] },
    { id: 'camera', label: 'Cameras', hasBattery: true, waterCaveat: false, hygieneNote: false, highlights: ['Sensor', 'Resolution', 'Lens Mount', 'Video', 'Autofocus', 'Battery'],
      repickChecks: ['Shutter count (if readable)','Sensor cleanliness','Lens glass scratches / fungus','Autofocus accuracy','Buttons & dials','Rear LCD / EVF','Card slot(s)','Battery health & charger','Ports (HDMI / USB / Mic)','Flash / hot shoe','Body wear','Ownership evidence'] },
    { id: 'monitor', label: 'Monitors', hasBattery: false, waterCaveat: false, hygieneNote: false, highlights: ['Size', 'Resolution', 'Refresh Rate', 'Panel', 'Ports', 'Brightness'],
      repickChecks: ['Dead / stuck pixels','Backlight bleed','Color uniformity','Panel scratches / dents','Brightness & OSD buttons','HDMI / DisplayPort inputs','Stand / tilt stability','Power adapter / cable','Speakers (if built-in)','Physical frame condition'] },
    { id: 'desktop_pc', label: 'Desktop PCs', hasBattery: false, waterCaveat: false, hygieneNote: false, highlights: ['CPU', 'GPU', 'RAM', 'SSD / Storage', 'Motherboard', 'PSU'],
      repickChecks: ['Boot & POST check','CPU temperature','GPU temperature & stress','RAM stability','SSD / HDD health','Motherboard capacitors / ports','PSU fan & noise','USB / Audio / LAN ports','Case condition','BIOS lock status','OS activation','Ownership evidence'] },
    { id: 'speaker', label: 'Speakers', hasBattery: true, waterCaveat: false, hygieneNote: false, highlights: ['Output Wattage', 'Drivers', 'Connectivity', 'Battery Life', 'Water Rating', 'Charging'],
      repickChecks: ['Sound clarity at volume','Bass / distortion check','Bluetooth pairing','AUX / USB / optical ports','Buttons & volume dial','Battery backup','Charging port','Grille & body damage','Microphone (if present)','Included cable'] },
    { id: 'other', label: 'Other Electronics', hasBattery: true, waterCaveat: false, hygieneNote: false, highlights: ['Category', 'Key Spec', 'Power', 'Connectivity', 'Dimensions', 'Warranty'],
      repickChecks: ['Power on & basic function','Display / indicator check','Ports & connectors','Battery / charger check','Physical condition','Known defects','Ownership evidence'] },
  ];

  const UNIVERSAL_DEMO_DEVICES = [
    { id: 'uni-lap-m3', category: 'laptop', isNew: true, condition: 'factory_sealed', brand: 'Apple', name: 'MacBook Air 13" M3', modelNumber: 'MRXV3HN/A (Ref)', price: 94900, mrp: 114900, verifiedDiscount: true,
      variants: [{ id: 'v1', label: '8GB / 256GB · Midnight', price: 94900, mrp: 114900, stock: 3 }, { id: 'v2', label: '16GB / 256GB · Starlight', price: 109900, mrp: 124900, stock: 2 }, { id: 'v3', label: '16GB / 512GB · Space Grey', price: 129900, mrp: 144900, stock: 0 }],
      highlights: { 'Processor (CPU)': 'Apple M3 8-Core', 'Graphics (GPU)': '8-Core / 10-Core', RAM: '8GB / 16GB Unified', 'SSD Storage': '256GB / 512GB', Display: '13.6" Liquid Retina', Battery: 'Up to 18 hrs (rated)' },
      boxContents: ['MacBook Air 13"', '30W / 35W USB-C Power Adapter', 'USB-C to MagSafe 3 Cable (2m)'] },
    { id: 'uni-ear-pro', category: 'earbuds', isNew: false, condition: 'repick', unitId: 'RP-00214', brand: 'Apple', name: 'AirPods Pro (2nd Gen USB-C)', modelNumber: 'MTJV3HN/A (Ref)', price: 13900, mrp: 0, cosmeticGrade: 'Excellent',
      batteryHealth: null, batteryStatus: 'Not measured (case & buds tested at counter)', hygieneNote: 'Used audio accessory — inspect ear tips, request unused replacement tips before use. No lab sanitization claim made.',
      knownDefects: 'Light pocket scuffs on charging case lid. Original unused M/S/L silicone tips status to confirm at pickup.', repairHistoryMode: 'No documented repairs',
      highlights: { Driver: 'Custom Apple Driver', ANC: 'Active Noise Cancellation', 'Battery Life': 'Up to 6 hrs / 30 hrs', Codecs: 'AAC', Bluetooth: 'v5.3', 'Water Rating': 'IP54 (verify)' },
      inspection: { 'Left earbud functionality': 'Passed', 'Right earbud functionality': 'Passed', 'Audio balance': 'Passed', 'Sound distortion': 'Passed', 'Microphone': 'Passed', 'Noise cancellation': 'Passed', 'Transparency mode': 'Passed', 'Touch controls': 'Not Tested', 'Bluetooth pairing': 'Passed', 'Earbud battery condition': 'Not Tested', 'Charging case condition': 'Passed', 'Charging contacts': 'Passed', 'Charging port': 'Passed', 'Physical damage': 'Partially Working', 'Cleaning & hygiene status': 'Partially Working', 'Ear tip condition': 'Not Tested', 'Included accessories': 'Partially Working' } },
    { id: 'uni-mon-lg', category: 'monitor', isNew: false, condition: 'repick', unitId: 'RP-00308', brand: 'LG', name: '27" UltraGear QHD 165Hz Monitor', modelNumber: '27GR75Q-B (Ref)', price: 14500, mrp: 0, cosmeticGrade: 'Pristine',
      knownDefects: '1 faint micro-scuff on rear stand base. Panel uniform with zero stuck pixels observed at demo check.', repairHistoryMode: 'Repair history unknown',
      highlights: { Size: '27 inch', Resolution: '2560×1440 (QHD)', 'Refresh Rate': '165Hz', Panel: 'IPS', Ports: '2× HDMI, 1× DP', Brightness: '300 nits' },
      inspection: { 'Dead / stuck pixels': 'Passed', 'Backlight bleed': 'Partially Working', 'Color uniformity': 'Passed', 'Panel scratches / dents': 'Passed', 'Brightness & OSD buttons': 'Passed', 'HDMI / DisplayPort inputs': 'Passed', 'Stand / tilt stability': 'Passed', 'Power adapter / cable': 'Passed', 'Speakers (if built-in)': 'Not Applicable', 'Physical frame condition': 'Passed' } },
    { id: 'uni-con-ps5', category: 'gaming_console', isNew: true, condition: 'factory_sealed', brand: 'Sony', name: 'PlayStation 5 Slim (Disc Edition)', modelNumber: 'CFI-2008A', price: 49990, mrp: 54990, verifiedDiscount: true,
      variants: [{ id: 'c1', label: '1TB Disc Edition', price: 49990, mrp: 54990, stock: 2 }, { id: 'c2', label: '1TB Digital Edition', price: 44990, mrp: 49990, stock: 1 }],
      highlights: { Storage: '1TB Custom SSD', Output: 'Up to 4K HDR', 'Refresh Rate': 'Up to 120Hz', 'Disc / Digital': 'Ultra HD Blu-ray / Digital', Controller: '1× DualSense', Connectivity: 'Wi-Fi 6, HDMI 2.1' },
      boxContents: ['PS5 Slim Console', '1× DualSense Wireless Controller', 'HDMI Cable', 'AC Power Cord', 'USB Cable'] },
    { id: 'uni-cam-a64', category: 'camera', isNew: false, condition: 'repick', unitId: 'RP-00401', brand: 'Sony', name: 'Alpha A6400 + 16–50mm Kit Lens', modelNumber: 'ILCE-6400L', price: 54500, mrp: 0, cosmeticGrade: 'Excellent',
      batteryHealth: null, batteryStatus: 'Not disclosed (NP-FW50 cell powers on)', knownDefects: 'Light brassing on hot-shoe edge. Shutter count not yet read via diagnostic tool.', repairHistoryMode: 'Repair history unknown',
      highlights: { Sensor: 'APS-C Exmor CMOS', Resolution: '24.2 MP', 'Lens Mount': 'Sony E-Mount', Video: '4K 30fps', Autofocus: '425-point Eye AF', Battery: 'NP-FW50' },
      inspection: { 'Shutter count (if readable)': 'Not Tested', 'Sensor cleanliness': 'Passed', 'Lens glass scratches / fungus': 'Passed', 'Autofocus accuracy': 'Passed', 'Buttons & dials': 'Passed', 'Rear LCD / EVF': 'Passed', 'Card slot(s)': 'Passed', 'Battery health & charger': 'Partially Working', 'Ports (HDMI / USB / Mic)': 'Passed', 'Flash / hot shoe': 'Passed', 'Body wear': 'Passed', 'Ownership evidence': 'Passed' } },
    { id: 'uni-watch-9', category: 'smartwatch', isNew: false, condition: 'repick', unitId: 'RP-00509', brand: 'Apple', name: 'Apple Watch Series 9 GPS (45mm)', modelNumber: 'MR9A3HN/A (Ref)', price: 24900, mrp: 0, cosmeticGrade: 'Excellent',
      batteryHealth: 91, batterySource: 'watchOS Settings screenshot (merchant-reported)', batteryMeasuredAt: '2026-12-26',
      hygieneNote: 'Previously worn strap — clean before wearing or request a fresh strap at counter.',
      waterCaveatNote: 'Water resistance is NOT guaranteed on previously owned smartwatches unless pressure-tested.',
      knownDefects: 'Tiny hairline mark near crown edge; invisible with screen on.', repairHistoryMode: 'No documented repairs',
      highlights: { 'Case Size': '45mm Aluminium', Display: 'Always-On OLED', 'Battery Life': 'Up to 18 hrs', Sensors: 'HR, SpO2, Temp', Connectivity: 'BT 5.3, Wi-Fi, GPS', 'Water Rating': 'Not guaranteed on RePick' },
      inspection: { 'Display condition': 'Passed', 'Touch response': 'Passed', 'Battery condition': 'Passed', 'Charging': 'Passed', 'Heart rate sensor': 'Passed', 'GPS functionality': 'Not Tested', 'Buttons': 'Passed', 'Digital crown': 'Passed', 'Speaker': 'Passed', 'Microphone': 'Passed', 'Bluetooth pairing': 'Passed', 'Strap condition': 'Partially Working', 'Body scratches': 'Partially Working', 'Account / pairing lock status': 'Passed', 'Repair history check': 'Passed' } },
    { id: 'uni-pc-rig', category: 'desktop_pc', isNew: true, condition: 'factory_sealed', brand: 'Custom', name: 'Creator & Gaming Desktop (i5-13400F / RTX 4060)', modelNumber: 'CUSTOM-VAPI-01', price: 68500, mrp: 0, verifiedDiscount: false,
      highlights: { CPU: 'Core i5-13400F', GPU: 'RTX 4060 8GB', RAM: '16GB DDR5', 'SSD / Storage': '1TB NVMe Gen4', Motherboard: 'B760M Wi-Fi', PSU: '650W 80+ Bronze' },
      boxContents: ['Assembled Desktop Tower', 'Power Cable', 'Wi-Fi Antennas', 'Individual component boxes & GST bills'] },
    { id: 'uni-spk-jbl', category: 'speaker', isNew: true, condition: 'open_box', brand: 'JBL', name: 'Charge 5 Portable Bluetooth Speaker', modelNumber: 'JBLCHARGE5BLK', price: 11999, mrp: 18999, verifiedDiscount: true,
      highlights: { 'Output Wattage': '40W RMS', Drivers: 'Woofer + Tweeter', Connectivity: 'Bluetooth 5.1', 'Battery Life': 'Up to 20 hrs', 'Water Rating': 'IP67 (new/sealed)', Charging: 'USB-C' },
      boxContents: ['JBL Charge 5 Speaker', 'USB-C Charging Cable', 'Quick Start Guide'] },
  ];

  function getCategorySchema(catId) {
    return CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
  }

  function summarizeInspection(checks, templateList) {
    const keys = (templateList && templateList.length) ? templateList : Object.keys(checks || {});
    let applicable = 0, passed = 0, failed = 0, partiallyWorking = 0, notTested = 0, notApplicable = 0;
    keys.forEach(k => {
      const val = (checks && checks[k]) || 'Not Tested';
      if (val === 'Not Applicable') { notApplicable++; return; }
      applicable++;
      if (val === 'Passed') passed++;
      else if (val === 'Failed') failed++;
      else if (val === 'Partially Working') partiallyWorking++;
      else notTested++;
    });
    return {
      total: keys.length, applicable, passed, failed, partiallyWorking, notTested, notApplicable,
      isComplete: applicable > 0 && notTested === 0,
      summaryLabel: notTested > 0 ? `${passed}/${applicable} applicable passed · ${notTested} untested` : `${passed}/${applicable} applicable passed`
    };
  }

  window.CELLIO_PDP_SCHEMAS = { DEVICE_CONDITIONS, CATEGORIES, UNIVERSAL_DEMO_DEVICES, getCategorySchema, summarizeInspection };
})();
