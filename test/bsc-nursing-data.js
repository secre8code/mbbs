// MCC NEET UG Counselling 2025 B.Sc. Nursing institute profile listing.
// Each record reflects the institute name, address, and bond-document status published by MCC.
const mccBscNursingRows = [
    ["200541", "College of Nursing Ahilya Bai College of Nursing, Maulana Azad Medical College, Ahilya Bai College of Nursing Lok Nayak Hospital Jawaharlal Nehru Marg, Delhi (NCT), 110002", "Delhi (NCT)", false],
    ["200542", "College of Nursing Dr. RML Hospital, New Delhi, Baba Kharak Singh Marg College of Nursing Dr RML Hospital, Delhi (NCT), 110001", "Delhi (NCT)", false],
    ["200543", "College of Nursing Florence Nightingale CON, New Delhi, collegeofnursinggtbh@gmail.com, Delhi (NCT), 110095", "Delhi (NCT)", false],
    ["200544", "College of Nursing LHMC, New Delhi, College of Nursing Lady Hardinge Medical College & Associated Hospitals New Delhi, Delhi (NCT), 110001", "Delhi (NCT)", false],
    ["200545", "College of Nursing RAK CON, New Delhi, Rajkumari Amrit Kaur College of Nursing Lajpat Nagar IV Near Moolchand Metro Station, Delhi (NCT), 110024", "Delhi (NCT)", false],
    ["200546", "College of Nursing Safdarjung Hospital, New Delhi, College of Nursing VMMC and Safdarjang Hospital New Delhi, Delhi (NCT), 110029", "Delhi (NCT)", false],
    ["200547", "College of Nursing BHU, VARANASI, The Director Institute of Medical Sciences Banaras Hindu University, Uttar Pradesh, 221005", "Uttar Pradesh", true],
    ["200622", "Laxmi Bai Batra College Of Nursing, Delhi, 45,46, 47, Tughlakabad Institutional Area, Mehrauli Badarpur Road, New Delhi, Delhi (NCT), 110062", "Delhi (NCT)", false],
    ["200623", "St. Stephen's Hospital College of Nursing, Delhi, ST. STEPHENS HOSPITAL, TIS HAZARI, Delhi (NCT), 110054", "Delhi (NCT)", false],
    ["200625", "College of Nursing, Hindu Rao Hospital, Delhi, COLLEGE OF NURSING , HINDU RAO HOSPITAL ,MALKA GANJ DELHI 110007, Delhi (NCT), 110007", "Delhi (NCT)", false],
    ["200626", "College of Nursing Kasturba Hospital, Delhi, College of Nursing Kasturba Hospital Daryganj, Delhi, Delhi (NCT), 110002", "Delhi (NCT)", false],
    ["200627", "Panna Dai College of Nursing, New Delhi, Deen Dayal Upadhayay Hospital, Hari Nagar, Delhi, Delhi (NCT), 110064", "Delhi (NCT)", false],
    ["200644", "Shakuntla School and College Of Nursing, New Delhi, Jaunti, Jaunti-Garhi Randhala Road, Delhi, Delhi (NCT), 110081", "Delhi (NCT)", false],
    ["200687", "ESIC College of Nursing, Indiranagar, Bangalore, 70 APPAREDDY PALYA 7TH MAIN INDIRANAGAR BENGALURU, Karnataka, 560008", "Karnataka", false],
    ["200688", "ESIC College of Nursing, Gulbarga, Karnataka, ESIC COLLEGE OF NURSING ESIC MEDICAL COLLEGE AND HOSPITAL SEDAM ROAD KALABURIGI, Karnataka, 585106", "Karnataka", false],
];

window.MCC_BSC_NURSING_INSTITUTES = mccBscNursingRows.map(([value, label, state, hasBondDocument]) => ({
    value,
    label,
    state,
    program: "B.Sc. Nursing",
    hasBondDocument,
    profileUrl: `https://mcc.admissions.nic.in/Counseling/Handler/ViewInstituteProfileDetailsDynamic.ashx?boardId=140032521&InstituteId=${encodeURIComponent(value)}`,
}));
