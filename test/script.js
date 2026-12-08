const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const siteHeader = document.querySelector(".site-header");
const scrollProgress = document.querySelector(".scroll-progress");

const getWebsiteHref = (website) => {
	const trimmedWebsite = website.trim();
	const href = /^https?:\/\//i.test(trimmedWebsite)
		? trimmedWebsite
		: `https://${trimmedWebsite}`;

	try {
		const parsedUrl = new URL(href);
		return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:"
			? parsedUrl.href
			: null;
	} catch {
		return null;
	}
};

const stateAdmissionStatuses = new Map([
	["andhra pradesh", "Open"],
	["bihar", "Open"],
	["chhattisgarh", "Open"],
	["haryana", "Open"],
	["himachal pradesh", "Open"],
	["jharkhand", "Open"],
	["karnataka", "Open"],
	["kerala", "Open"],
	["madhya pradesh", "Open from round 2"],
	["maharashtra", "Open - institutional quota only"],
	["manipur", "Open"],
	["pondicherry", "Open"],
	["puducherry", "Open"],
	["rajasthan", "Open from round 3"],
	["sikkim", "Open"],
	["tamil nadu", "Open"],
	["telangana", "Open"],
	["tripura", "Open"],
	["uttar pradesh", "Open"],
	["uttarakhand", "Open"],
	["west bengal", "Open"],
	["jammu and kashmir", "Closed"],
	["jammu & kashmir", "Closed"],
	["odisha", "Closed"],
	["punjab", "Closed"],
]);

const formatStateOption = ([name, value]) => {
	const status = stateAdmissionStatuses.get(name.trim().toLowerCase());
	return [status ? `${name} (${status})` : name, value];
};

const instituteTableHeaders = [
	"S.NO",
	"STATE",
	"COLLEGE NAME",
	"MBBS",
	"BDS",
	"COUNSELING AUTHORITY",
	"UNDER MCC",
	"STATE - OPEN",
	"STATE - CLOSED",
	"NO OF SEATS",
	"GOVT COLLEGE (CENTRAL / STATE)",
	"PRIVATE COLLEGE",
	"FEES PER YEAR (TENTATIVE)",
	"OTHER CHARGES",
];

const hiddenInstituteFields = new Set([
	"MBBS BDS (BOTH)",
	"APPLICATION FEES (TENTATIVE)",
	"MCC ID",
	"WEBSITE",
	"Service Bond",
	"Bond Free Penality",
	"Study Discontiue Bond",
	"Stipend (Monthly)",
]);

const createInstituteTable = (headers = instituteTableHeaders) => {
	const table = document.createElement("table");
	table.className = "institute-table";
	const thead = table.createTHead();
	const headerRow = thead.insertRow();
	headers.forEach((header) => {
		const cell = document.createElement("th");
		cell.scope = "col";
		cell.textContent = header;
		headerRow.append(cell);
	});
	table.createTBody();
	return table;
};

if (menuToggle && siteNav) {
	menuToggle.addEventListener("click", () => {
		const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
		menuToggle.setAttribute("aria-expanded", String(isOpen));
		menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
		siteNav.classList.toggle("is-open", isOpen);
		document.body.classList.toggle("menu-open", isOpen);
	});

	siteNav.addEventListener("click", (event) => {
		if (event.target.closest("a")) {
			siteNav.classList.remove("is-open");
			menuToggle.setAttribute("aria-expanded", "false");
			menuToggle.setAttribute("aria-label", "Open navigation");
			document.body.classList.remove("menu-open");
		}
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
			menuToggle.click();
			menuToggle.focus();
		}
	});
}

if (siteHeader) {
	const updateScrollState = () => {
		const scrollTop = window.scrollY;
		const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
		const progress = scrollRange > 0 ? Math.min(scrollTop / scrollRange, 1) : 0;

		siteHeader.classList.toggle("is-scrolled", scrollTop > 12);
		if (scrollProgress) {
			scrollProgress.style.transform = `scaleX(${progress})`;
		}
	};

	let scrollFrame = 0;
	window.addEventListener("scroll", () => {
		if (scrollFrame) return;
		scrollFrame = window.requestAnimationFrame(() => {
			updateScrollState();
			scrollFrame = 0;
		});
	}, { passive: true });
	updateScrollState();

	const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
	const sections = [...document.querySelectorAll(
		"#top, #institute-finder, #mbbs-overview, #mbbs-pathway, #bds-overview, #bds-pathway, #nursing-overview, #nursing-pathway, #contact"
	)].filter((section) => !section.hidden);

	if ("IntersectionObserver" in window && navLinks.length) {
		const sectionObserver = new IntersectionObserver((entries) => {
			const visible = entries
				.filter((entry) => entry.isIntersecting)
				.sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
			if (!visible) return;

			navLinks.forEach((link) => link.classList.remove("is-active"));
			const activeLink = navLinks.find((link) => {
				const target = link.getAttribute("href");
				return target === `#${visible.target.id}`;
			});
			activeLink?.classList.add("is-active");
		}, {
			rootMargin: "-20% 0px -65%",
			threshold: [0, 0.1, 0.3],
		});

		sections.forEach((section) => sectionObserver.observe(section));
	}
}

const instituteForm = document.querySelector("#institute-form");

if (instituteForm) {
	const programSelect = document.querySelector("#program");
	const typeField = document.querySelector("#type-field");
	const typeSelect = document.querySelector("#institute-type");
	const categoryField = document.querySelector("#category-field");
	const categorySelect = document.querySelector("#institute-category");
	const instituteField = document.querySelector("#institute-field");
	const instituteSelect = document.querySelector("#institute-name");
	const selectedInstituteName = document.querySelector("#selected-institute-name");
	const state = document.querySelector("#state");
	const stateField = document.querySelector("#state-field");
	const result = document.querySelector("#lookup-result");
	const resultSummary = document.querySelector("#selected-institute-summary");
	const instituteDialog = document.querySelector("#home-institute-dialog");
	const instituteDialogTitle = document.querySelector("#home-institute-dialog-title");
	const instituteDialogContent = document.querySelector("#home-institute-dialog-content");
	const closeInstituteDialog = instituteDialog.querySelector(".home-institute-dialog__close");
	closeInstituteDialog.addEventListener("click", () => {
    instituteDialog.close();
});

instituteDialog.addEventListener("click", (event) => {
    if (event.target === instituteDialog) {
        instituteDialog.close();
    }
});
	const resultLabel = result.querySelector(".finder-kicker");
	const resultAction = result.querySelector("a");
	let availableStates = null;
	let instituteRequest = 0;
	const bdsInstitutes = window.MCC_BDS_INSTITUTES;
	const nursingInstitutes = window.MCC_BSC_NURSING_INSTITUTES;
	const courseOverviewLinks = [...document.querySelectorAll(
		'.site-nav a[href="#program-summary-title"], .site-footer__links a[href="#program-summary-title"]'
	)];
	const coursePathwayLinks = [...document.querySelectorAll(
		'.site-nav a[href="#pathway-title"], .site-footer__links a[href="#pathway-title"]'
	)];
	const workbookStateNames = window.MBBS_WORKBOOK_DATA?.states
		? Object.keys(window.MBBS_WORKBOOK_DATA.states)
		: [];
	const fallbackStates = (workbookStateNames.length
		? workbookStateNames
		: [
		"Andhra Pradesh",
		"Arunachal Pradesh",
		"Assam",
		"Bihar",
		"Chhattisgarh",
		"Goa",
		"Gujarat",
		"Haryana",
		"Himachal Pradesh",
		"Jharkhand",
		"Karnataka",
		"Kerala",
		"Madhya Pradesh",
		"Maharashtra",
		"Manipur",
		"Meghalaya",
		"Mizoram",
		"Nagaland",
		"Odisha",
		"Pondicherry",
		"Punjab",
		"Rajasthan",
		"Sikkim",
		"Tamil Nadu",
		"Telangana",
		"Tripura",
		"Uttar Pradesh",
		"Uttarakhand",
		"West Bengal",
		"Andaman and Nicobar Islands",
		"Chandigarh",
		"Dadra and Nagar Haveli and Daman and Diu",
		"Delhi",
		"Jammu and Kashmir",
		"Ladakh",
		"Lakshadweep",
		"Puducherry",
		]).map((stateName) => [stateName, stateName]);

	const setOptions = (select, placeholder, options) => {
		select.replaceChildren(new Option(placeholder, ""), ...options.map(([label, value]) => new Option(label, value)));
		select.disabled = options.length === 0;
	};

	const setStateOptions = (placeholder, options) =>
		setOptions(state, placeholder, options.map(formatStateOption));

	const showResult = (message, isError = false) => {
		resultLabel.textContent = isError ? "Lookup unavailable" : "Institute selected";
		resultSummary.textContent = message;
		resultAction.hidden = isError;
		result.hidden = false;
	};

	const updateCourseSections = () => {
		const isBds = programSelect.value === "BDS";
		const isNursing = programSelect.value === "BScNursing";
		const overviewId = isNursing ? "#nursing-summary-title" : isBds ? "#bds-summary-title" : "#program-summary-title";
		const pathwayId = isNursing ? "#nursing-pathway-title" : isBds ? "#bds-pathway-title" : "#pathway-title";
		document.querySelector("#mbbs-overview").hidden = isBds || isNursing;
		document.querySelector("#mbbs-pathway").hidden = isBds || isNursing;
		document.querySelector("#bds-overview").hidden = !isBds;
		document.querySelector("#bds-pathway").hidden = !isBds;
		document.querySelector("#nursing-overview").hidden = !isNursing;
		document.querySelector("#nursing-pathway").hidden = !isNursing;
		resultAction.href = overviewId;
		resultAction.firstChild.textContent = `Explore ${isNursing ? "B.Sc. Nursing" : isBds ? "BDS" : "MBBS"} information `;
		courseOverviewLinks.forEach((link) => {
			link.href = overviewId;
			link.textContent = `${isNursing ? "B.Sc. Nursing" : isBds ? "BDS" : "MBBS"} overview`;
		});
		coursePathwayLinks.forEach((link) => {
			link.href = pathwayId;
		});
	};

	const renderInstituteDetails = (title, fields) => {
		instituteDialogTitle.textContent = title;
		instituteDialogContent.replaceChildren();

		fields.forEach(([fieldLabel, fieldValue]) => {
			if (fieldValue === null || typeof fieldValue === "undefined" || !String(fieldValue).trim()) return;

			const field = document.createElement("div");
			field.className = "home-institute-dialog__field";

			const label = document.createElement("span");
			label.textContent = fieldLabel;

			const value = document.createElement("p");
			const href = fieldLabel === "Website"
				? getWebsiteHref(String(fieldValue))
				: fieldLabel === "Official profile"
					? String(fieldValue)
					: null;
			if (href) {
				const link = document.createElement("a");
				link.href = href;
				link.target = "_blank";
				link.rel = "noopener noreferrer";
				link.textContent = fieldLabel === "Official profile" ? "Open MCC profile (PDF)" : String(fieldValue).trim();
				value.append(link);
			} else {
				value.textContent = String(fieldValue);
			}

			field.append(label, value);
			instituteDialogContent.append(field);
		});

		instituteDialog.showModal();
	};

	const requestApi = async (resource, parameters = {}) => {
		const query = new URLSearchParams({ resource, ...parameters });
		const response = await fetch(`api.php?${query}`);
		const payload = await response.json();

		if (!response.ok || !payload.success) {
			throw new Error(payload.error || "The database request could not be completed.");
		}

		return payload.data;
	};

	const loadStates = async () => {
		availableStates = availableStates || fallbackStates;
		if (!state.value) {
			setStateOptions("Choose a state", availableStates);
		}
		try {
			const states = await requestApi("states");
			const databaseStates = states.length
				? states.map((stateName) => [stateName, stateName])
				: fallbackStates;
			availableStates = databaseStates;
			if (typeSelect.value === "States") {
				if (!state.value) {
					setStateOptions("Choose a state", availableStates);
				}
				if (states.length === 0) {
					showResult("No states were returned by the database. You can choose a state, but institute results require the database to contain state data.", true);
				}
			}
		} catch (error) {
			console.error("Could not load institute states:", error);
			availableStates = fallbackStates;
			if (typeSelect.value === "States") {
				setStateOptions("Choose a state", availableStates);
				showResult(error.message, true);
			}
		}
	};

	const updateInstituteFields = () => {
		const hasProgram = Boolean(programSelect.value);
		const isBds = programSelect.value === "BDS";
		const isNursing = programSelect.value === "BScNursing";
		const isMccProfileProgram = isBds || isNursing;
		const isAllIndia = typeSelect.value === "All" && !isMccProfileProgram;
		const isStates = typeSelect.value === "States";
		typeField.hidden = !hasProgram;
		typeSelect.required = hasProgram;
		categoryField.hidden = !isAllIndia;
		categorySelect.required = isAllIndia;
		if (!isAllIndia) categorySelect.value = "";
		stateField.hidden = !isStates;
		state.required = isStates;
		instituteField.hidden = !isStates;
		instituteSelect.required = isStates;
		instituteForm.classList.toggle("lookup-form--category", isAllIndia);
		instituteForm.classList.toggle("lookup-form--state", isStates);
		instituteForm.classList.toggle("lookup-form--program", !hasProgram);
		instituteForm.classList.toggle("lookup-form--type", hasProgram && (!typeSelect.value || (isMccProfileProgram && typeSelect.value === "All")));
		selectedInstituteName.hidden = true;
		selectedInstituteName.textContent = "";
		instituteSelect.title = "";
		result.hidden = true;
		updateCourseSections();

		if (!isStates) {
			state.value = "";
			setStateOptions("Choose a state", []);
			setOptions(instituteSelect, "Select an institute Type", []);
			return;
		}

		if (isMccProfileProgram) {
			const records = isNursing ? nursingInstitutes : bdsInstitutes;
			const states = [...new Set((records || []).map(({ state: stateName }) => stateName))]
				.filter((stateName) => stateName && stateName !== "State not stated")
				.sort((a, b) => a.localeCompare(b));
			setStateOptions("Choose a state", states.map((stateName) => [stateName, stateName]));
		} else if (availableStates) {
			setStateOptions("Choose a state", availableStates);
		} else {
			loadStates();
		}
		setOptions(instituteSelect, "Choose a state first", []);
	};

	categoryField.hidden = true;
	stateField.hidden = true;
	instituteField.hidden = true;
	categorySelect.required = false;
	typeSelect.required = false;
	state.required = false;
	instituteSelect.required = false;

	programSelect.addEventListener("change", () => {
		typeSelect.value = "";
		updateInstituteFields();
	});

	typeSelect.addEventListener("change", () => {
		updateInstituteFields();
	});

	updateInstituteFields();

	state.addEventListener("change", async () => {
		const requestedState = state.value;
		const requestId = ++instituteRequest;
		result.hidden = true;
		selectedInstituteName.hidden = true;
		selectedInstituteName.textContent = "";
		instituteSelect.title = "";
		if (!requestedState) {
			setOptions(instituteSelect, "Choose a state first", []);
			return;
		}

		if (programSelect.value === "BDS" || programSelect.value === "BScNursing") {
			const records = programSelect.value === "BScNursing" ? nursingInstitutes : bdsInstitutes;
			const institutes = (records || []).filter(({ state: stateName }) => stateName === requestedState);
			setOptions(
				instituteSelect,
				institutes.length ? "Select an institute" : "No institutes found",
				institutes.map(({ label, value }) => [label, value])
			);
			return;
		}

		setOptions(instituteSelect, "Loading institutes...", []);
		try {
			const institutes = await requestApi("institutes", { state: requestedState });
			if (requestId !== instituteRequest || state.value !== requestedState) return;
			setOptions(
				instituteSelect,
				institutes.length ? "Select an institute" : "No institutes found",
				institutes.map(({ label, value }) => [label, value])
			);
		} catch (error) {
			console.error("Could not load institutes:", error);
			if (requestId !== instituteRequest) return;
			setOptions(instituteSelect, "Institutes could not be loaded", []);
			showResult(error.message, true);
		}
	});

	instituteSelect.addEventListener("change", () => {
		const selectedName = instituteSelect.selectedOptions[0]?.textContent || "";
		selectedInstituteName.textContent = selectedName;
		selectedInstituteName.hidden = !selectedName || !instituteSelect.value;
		instituteSelect.title = selectedName;
		result.hidden = true;
	});

	instituteForm.addEventListener("submit", async (event) => {
		event.preventDefault();
		if (!programSelect.value) {
			programSelect.focus();
			return;
		}
		if (!typeSelect.value) {
			typeSelect.focus();
			return;
		}

		if (typeSelect.value === "All") {
			if (programSelect.value === "BDS" || programSelect.value === "BScNursing") {
				window.location.href = `info.html?program=${encodeURIComponent(programSelect.value)}&type=All`;
				return;
			}
			if (!categorySelect.value) {
				categorySelect.focus();
				return;
			}
			window.location.href = `info.html?type=${encodeURIComponent(categorySelect.value)}`;
			return;
		}

		if (!state.value || !instituteSelect.value) return;

		if (programSelect.value === "BDS" || programSelect.value === "BScNursing") {
			const isNursing = programSelect.value === "BScNursing";
			const records = isNursing ? nursingInstitutes : bdsInstitutes;
			const selectedInstitute = (records || []).find(({ value }) => value === instituteSelect.value);
			if (!selectedInstitute) {
				showResult(`The selected ${isNursing ? "B.Sc. Nursing" : "BDS"} institute could not be found in the MCC listing. Please refresh the page and try again.`, true);
				return;
			}
			result.hidden = true;
			renderInstituteDetails(
				selectedInstitute.label.replace(/\s*\(\d+\)\s*$/, "").split(",").slice(0, 2).join(",").trim(),
				[
					["Program", isNursing ? "B.Sc. Nursing" : "BDS"],
					["State", selectedInstitute.state],
					["Official listing", selectedInstitute.label],
					["MCC institute ID", selectedInstitute.value],
					["Official profile", selectedInstitute.profileUrl],
					["Bond document", selectedInstitute.hasBondDocument ? "Available on MCC listing" : "Not available on MCC listing"],
				]
			);
			return;
		}

		try {
			const selectedInstitute = await requestApi("details", { id: instituteSelect.value });
			result.hidden = true;
			renderInstituteDetails(
				selectedInstitute.label
					.replace(/\s*\(\d+\)\s*$/, "")
					.split(",")[0]
					.trim(),
				[
					["State", selectedInstitute.state],
					["Official listing", selectedInstitute.label],
					["MCC institute ID", selectedInstitute.value],
					["Program", selectedInstitute.program],
					["Website", selectedInstitute.website],
					["Affiliating University", selectedInstitute.affiliatingUniversity],
					["Seat Matrix", selectedInstitute.seatMatrix],
					["Fees", selectedInstitute.fees],
					["Contact Number", selectedInstitute.contactNumber],
				]
			);
		} catch (error) {
			console.error("Could not load institute details:", error);
			showResult(error.message, true);
		}
	});
}

const institutePickerForm = document.querySelector("#institute-picker-form");

if (institutePickerForm) {
	const directoryProgram = document.querySelector("#directory-program");
	const instituteType = document.querySelector("#institute-type");
	const categoryField = document.querySelector("#category-field");
	const results = document.querySelector("#institute-results");
	const resultsHeading = document.querySelector("#institute-results-heading");
	const resultsStatus = document.querySelector("#institute-results-status");
	const resultsList = document.querySelector("#institute-results-list");
	const profileFilters = document.querySelector("#profile-filters");
	const profileSearch = document.querySelector("#profile-search");
	const profileStateSummary = document.querySelector("#profile-state-summary");
	const profileStateOptions = document.querySelector("#profile-state-options");
	const profileSourceNote = document.querySelector("#profile-source-note");
	const workbookReference = document.querySelector("#mbbs-workbook-reference");
	const counsellingAuthoritiesBody = document.querySelector("#mbbs-counselling-authorities");
	const cutoffReferenceBody = document.querySelector("#mbbs-cutoff-reference");
	const pickerKicker = document.querySelector(".institute-picker__kicker");
	const pickerTitle = document.querySelector("#picker-title");
	const pickerIntro = document.querySelector(".institute-picker__intro");
	const pickerSubmit = institutePickerForm.querySelector(".institute-picker__submit");
	const instituteDialog = document.querySelector("#institute-dialog");
	const instituteDialogTitle = document.querySelector("#institute-dialog-title");
	const instituteDialogContent = document.querySelector("#institute-dialog-content");
	const closeInstituteDialog = instituteDialog.querySelector(".institute-dialog__close");
	const floatingEnquiryTrigger = document.querySelector("#floating-enquiry-trigger");
	const enquirySelectionCount = document.querySelector("#enquiry-selection-count");
	const enquiryDialog = document.querySelector("#enquiry-dialog");
	const closeEnquiryDialog = document.querySelector("#enquiry-dialog-close");
	const enquiryForm = document.querySelector("#enquiry-form");
	const enquirySelectionList = document.querySelector("#enquiry-selection-list");
	const enquirySelectionEmpty = document.querySelector("#enquiry-selection-empty");
	const preferenceListItems = document.querySelector("#preference-list-items");
	const preferenceListEmpty = document.querySelector("#preference-list-empty");
	const preferenceListCount = document.querySelector("#preference-list-count");
	const preferenceListDownload = document.querySelector("#preference-list-download");
	const enquiryFormSubmit = document.querySelector("#enquiry-form-submit");
	const enquiryFormStatus = document.querySelector("#enquiry-form-status");
	const renderDirectoryDialog = (title, fields) => {
		instituteDialogTitle.textContent = title;
		instituteDialogContent.replaceChildren();

		fields.forEach(([labelText, valueText, isLink = false]) => {
			if (valueText === null || typeof valueText === "undefined" || !String(valueText).trim()) return;

			const field = document.createElement("div");
			field.className = "institute-dialog__field";

			const label = document.createElement("span");
			label.textContent = labelText;

			const value = document.createElement("p");
			if (isLink) {
				const href = getWebsiteHref(String(valueText));
				if (href) {
					const link = document.createElement("a");
					link.href = href;
					link.target = "_blank";
					link.rel = "noopener noreferrer";
					link.textContent = labelText === "Official profile"
						? "Open official MCC profile"
						: "Visit official website";
					value.append(link);
				} else {
					value.textContent = String(valueText);
				}
			} else {
				value.textContent = String(valueText);
			}

			field.append(label, value);
			instituteDialogContent.append(field);
		});

		instituteDialog.showModal();
	};

	const openProfileDialog = (institute, programName) => {
		const name = institute.label.replace(/\s*\(\d+\)\s*$/, "").trim();
		renderDirectoryDialog(name, [
			["Program", programName],
			["State", institute.state],
			["Official listing", institute.label.replace(/\s*\(\d+\)\s*$/, "")],
			["Official profile", institute.profileUrl, true],
			["Bond document", institute.hasBondDocument ? "Available on MCC listing" : "Not available on MCC listing"],
		]);
	};
	const instituteTypes = {
		All: "All institutes",
		AIC: "All India except Central University",
		CUN: "Central University",
		DUN: "Deemed University",
		ESI: "Employees State Insurance Scheme",
		AMS: "All India Institute of Medical Sciences (AIIMS)",
		JIP: "Jawaharlal Institute of Postgraduate Medical Education and Research (JIPMER)",
	};
	const institutePageSize = 24;
	let mbbsCurrentPage = 1;
	let mbbsCurrentInstitutes = [];
	let profileCurrentPage = 1;
	let profileCurrentInstitutes = [];
	let workbookInstituteRecords = [];
	const normalizeAuthorityLookupName = (name) => String(name || "")
		.replace(/\s*\(\d+\)\s*$/, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "");
	const getCounsellingAuthority = (selection) => {
		const suppliedAuthority = selection.counsellingAuthority
			|| selection.workbookRecord?.["COUNSELING AUTHORITY"];
		if (suppliedAuthority) return String(suppliedAuthority).trim();

		const workbookData = window.MBBS_WORKBOOK_DATA;
		const workbookStates = workbookData?.states || {};
		const targetNames = [selection.name, selection.label]
			.map(normalizeAuthorityLookupName)
			.filter(Boolean);
		const preferredStateRecords = selection.state && workbookStates[selection.state]
			? [workbookStates[selection.state]]
			: Object.values(workbookStates);
		for (const stateRecords of preferredStateRecords) {
			const match = stateRecords.find((record) => {
				const recordName = normalizeAuthorityLookupName(record["COLLEGE NAME"]);
				return targetNames.some((targetName) => recordName === targetName
					|| (Math.min(recordName.length, targetName.length) > 18
						&& (recordName.includes(targetName.slice(0, 18))
							|| targetName.includes(recordName.slice(0, 18)))));
			});
			const authority = match?.["COUNSELING AUTHORITY"];
			if (authority) return String(authority).trim();
		}

		const normalizeState = (state) => String(state || "")
			.toLowerCase()
			.replace(/&/g, "and")
			.replace(/[^a-z0-9]/g, "");
		const stateAuthority = (workbookData?.stateCounselingAuthority || []).find((record) =>
			normalizeState(record.STATE) === normalizeState(selection.state)
			&& String(record["COUNSELING AUTHORITY"] || "").trim()
		);
		return String(stateAuthority?.["COUNSELING AUTHORITY"] || "").trim();
	};
	const selectedEnquiries = new Map();
	const preferenceStorageKey = "meraki-preference-list-v1";

	try {
		const savedPreferences = JSON.parse(localStorage.getItem(preferenceStorageKey) || "[]");
		if (Array.isArray(savedPreferences)) {
			savedPreferences.forEach((selection) => {
				if (!selection || typeof selection !== "object") return;
				const key = JSON.stringify([
					selection.program || "",
					selection.instituteId || "",
					selection.state || "",
					selection.label || selection.name || "",
				]);
				selectedEnquiries.set(key, {
					name: selection.name || selection.label || "Institute",
					program: selection.program || "",
					state: selection.state || "",
					instituteId: selection.instituteId || "",
					counsellingAuthority: getCounsellingAuthority(selection),
				});
			});
		}
	} catch (error) {
		console.warn("Could not restore the saved preference list:", error);
	}

	const indianStatesAndUnionTerritories = [
		"Andaman and Nicobar Islands",
		"Andhra Pradesh",
		"Arunachal Pradesh",
		"Assam",
		"Bihar",
		"Chandigarh",
		"Chhattisgarh",
		"Dadra and Nagar Haveli and Daman and Diu",
		"Delhi (NCT)",
		"Goa",
		"Gujarat",
		"Haryana",
		"Himachal Pradesh",
		"Jammu and Kashmir",
		"Jharkhand",
		"Karnataka",
		"Kerala",
		"Ladakh",
		"Lakshadweep",
		"Madhya Pradesh",
		"Maharashtra",
		"Manipur",
		"Meghalaya",
		"Mizoram",
		"Nagaland",
		"Odisha",
		"Puducherry",
		"Punjab",
		"Rajasthan",
		"Sikkim",
		"Tamil Nadu",
		"Telangana",
		"Tripura",
		"Uttar Pradesh",
		"Uttarakhand",
		"West Bengal",
	];
	const normalizeStateName = (stateName) => {
		const normalized = String(stateName || "")
			.toLowerCase()
			.replace(/\([^)]*\)/g, "")
			.replace(/&/g, "and")
			.replace(/[^a-z]/g, "");
		if (normalized === "andamanandnicobar") return "andamanandnicobarislands";
		if (["dadarandnagarhaveli", "dadraandnagarhaveli", "damananddiu"].includes(normalized)) {
			return "dadraandnagarhavelianddamananddiu";
		}
		if (["pondicherry", "puducherry"].includes(normalized)) {
			return "puducherry";
		}
		return normalized;
	};
	const matchesSelectedStates = (stateName, selectedStates) => selectedStates.some(
		(selectedState) => normalizeStateName(selectedState) === normalizeStateName(stateName)
	);
	const getSelectedStates = () => [...profileStateOptions.querySelectorAll('input[type="checkbox"]:checked')]
		.map((checkbox) => checkbox.value)
		.filter(Boolean);
	const updateStateFilterLabel = () => {
		const selectedStates = getSelectedStates();
		profileStateSummary.textContent = selectedStates.length === 0
			? "All states"
			: selectedStates.length === 1
				? selectedStates[0]
				: `${selectedStates.length} states selected`;
	};
	const renderStateOptions = () => {
		profileStateOptions.replaceChildren();
		[
			["All states", ""],
			...indianStatesAndUnionTerritories.map((stateName) => [stateName, stateName]),
		].forEach(([labelText, value]) => {
			const label = document.createElement("label");
			const checkbox = document.createElement("input");
			checkbox.type = "checkbox";
			checkbox.value = value;
			checkbox.checked = value === "";
			label.append(checkbox, document.createTextNode(labelText));
			profileStateOptions.append(label);
		});
		updateStateFilterLabel();
	};
	const updateEnquirySelectionUI = () => {
		try {
			localStorage.setItem(preferenceStorageKey, JSON.stringify([...selectedEnquiries.values()]));
		} catch (error) {
			console.warn("Could not save the preference list:", error);
		}
		enquirySelectionCount.textContent = String(selectedEnquiries.size);
		enquiryFormSubmit.disabled = selectedEnquiries.size === 0;
		enquirySelectionEmpty.hidden = selectedEnquiries.size > 0;
		preferenceListCount.textContent = `${selectedEnquiries.size} selected`;
		preferenceListEmpty.hidden = selectedEnquiries.size > 0;

		[enquirySelectionList, preferenceListItems].forEach((list) => {
			list.replaceChildren();
			let preferenceIndex = 0;
			selectedEnquiries.forEach((selection, key) => {
				preferenceIndex += 1;
				const item = document.createElement("li");
				item.className = "enquiry-selection__item";
				const details = document.createElement("div");
				const name = document.createElement("div");
				name.className = "enquiry-selection__name";
				name.textContent = list === preferenceListItems
					? `${preferenceIndex}. ${selection.name}`
					: selection.name;
				const metadata = document.createElement("div");
				metadata.className = "enquiry-selection__details";
				metadata.textContent = [selection.program, selection.state]
					.filter(Boolean)
					.join(" · ");
				details.append(name, metadata);

				const remove = document.createElement("button");
				remove.type = "button";
				remove.className = "enquiry-selection__remove";
				remove.textContent = "Remove";
				const listName = list === preferenceListItems ? "preference list" : "enquiry";
				remove.setAttribute("aria-label", `Remove ${selection.name} from ${listName}`);
				remove.addEventListener("click", () => {
					selectedEnquiries.delete(key);
					updateEnquirySelectionUI();
				});
				item.append(details, remove);
				list.append(item);
			});
		});

		resultsList.querySelectorAll(".institute-table__select").forEach((checkbox) => {
			checkbox.checked = selectedEnquiries.has(checkbox.dataset.selectionKey);
		});
	};
	const escapePdfText = (text) => String(text || "")
		.normalize("NFKD")
		.replace(/[^\x20-\x7E]/g, "")
		.replace(/([\\()])/g, "\\$1");
	const wrapPdfText = (text, maxLength = 95) => {
		const words = escapePdfText(text).split(/\s+/).filter(Boolean);
		const lines = [];
		let line = "";
		words.forEach((word) => {
			const candidate = line ? `${line} ${word}` : word;
			if (candidate.length > maxLength && line) {
				lines.push(line);
				line = word;
			} else {
				line = candidate;
			}
		});
		if (line) lines.push(line);
		return lines.length ? lines : [""];
	};
	const createPreferencePdf = async () => {
		if (!window.jspdf?.jsPDF || !window.jspdf.jsPDF.API?.autoTable) {
			throw new Error("PDF generator could not be loaded.");
		}

		const { jsPDF } = window.jspdf;
		const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
		const pageWidth = pdf.internal.pageSize.getWidth();
		const selections = [...selectedEnquiries.values()];
		pdf.setProperties({
			title: "Meraki - My Preference List",
			subject: "Institute preference list",
			author: "Meraki School of Higher Education",
			creator: "Meraki Institute Directory",
		});
		let logoDataUrl = null;
		try {
			let logoBlob = null;
			for (const logoUrl of [
				"meraki-logo.png?v=20261202-12",
				"https://merakiedu.in/images/meraki%20logo.png?v=20261202-12",
			]) {
				try {
					const logoResponse = await fetch(logoUrl, { cache: "no-store" });
					if (logoResponse.ok) {
						logoBlob = await logoResponse.blob();
						break;
					}
				} catch (error) {
					console.warn("Could not load logo from:", logoUrl, error);
				}
			}
			if (logoBlob) {
				logoDataUrl = await new Promise((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(reader.result);
					reader.onerror = reject;
					reader.readAsDataURL(logoBlob);
				});
			}
		} catch (error) {
			console.warn("Could not load the Meraki logo for the PDF:", error);
		}

		pdf.setFillColor(0, 0, 0);
		pdf.rect(0, 0, pageWidth, 48, "F");
		pdf.setFillColor(242, 168, 16);
		pdf.rect(0, 48, pageWidth, 2.5, "F");
		pdf.setTextColor(255, 255, 255);
		pdf.setFont("helvetica", "bold");
		pdf.setFontSize(21);
		pdf.text("MY PREFERENCE LIST", 14, 20);
		pdf.setTextColor(224, 229, 236);
		pdf.setFont("helvetica", "normal");
		pdf.setFontSize(9);
		pdf.text("MEDICAL ADMISSION COUNSELLING", 14, 29);
		pdf.setTextColor(242, 168, 16);
		pdf.setFont("helvetica", "bold");
		pdf.setFontSize(10);
		pdf.text(`${selections.length} institutes selected`, 14, 38);
		pdf.setTextColor(255, 255, 255);
		pdf.text("MERAKI SCHOOL OF HIGHER EDUCATION", 14, 44);
		if (logoDataUrl) {
			pdf.addImage(logoDataUrl, "PNG", pageWidth - 67, 7, 51, 30);
		} else {
			pdf.setTextColor(255, 255, 255);
			pdf.setFont("helvetica", "bold");
			pdf.setFontSize(17);
			pdf.text("meraki", pageWidth - 17, 20, { align: "right" });
			pdf.setFont("helvetica", "normal");
			pdf.setFontSize(7);
			pdf.text("SCHOOL OF HIGHER EDUCATION", pageWidth - 17, 26, { align: "right" });
		}
		pdf.link(pageWidth - 67, 7, 51, 30, { url: "https://merakiedu.in/" });

		const rows = selections.map((selection, index) => [
			String(index + 1).padStart(2, "0"),
			selection.name || "-",
			selection.program || "-",
			selection.state || "-",
			getCounsellingAuthority(selection) || "Not listed",
		]);

		pdf.autoTable({
			startY: 59,
			head: [["S.NO.", "INSTITUTE NAME", "PROGRAM", "STATE", "COUNSELLING AUTHORITY"]],
			body: rows,
			margin: { top: 59, left: 14, right: 14, bottom: 23 },
			theme: "grid",
			showHead: "everyPage",
			headStyles: {
				fillColor: [242, 168, 16],
				textColor: [20, 34, 54],
				fontStyle: "bold",
				fontSize: 8,
				cellPadding: 3.4,
				halign: "left",
			},
			bodyStyles: {
				fontSize: 8.2,
				textColor: [35, 45, 58],
				cellPadding: 3.8,
				valign: "middle",
				lineColor: [218, 224, 232],
				lineWidth: 0.15,
			},
			alternateRowStyles: {
				fillColor: [255, 249, 232],
			},
			columnStyles: {
				0: { cellWidth: 10, halign: "center", fontStyle: "bold", textColor: [20, 34, 54] },
				1: { cellWidth: 64, fontStyle: "bold" },
				2: { cellWidth: 22, halign: "center" },
				3: { cellWidth: 34 },
				4: { cellWidth: 52 },
			},
			didDrawPage: (data) => {
				const pageHeight = pdf.internal.pageSize.getHeight();
				pdf.setFillColor(20, 34, 54);
				pdf.rect(0, pageHeight - 21, pageWidth, 21, "F");
				pdf.setDrawColor(242, 168, 16);
				pdf.setLineWidth(1.2);
				pdf.line(14, pageHeight - 21, pageWidth - 14, pageHeight - 21);
				pdf.setTextColor(255, 255, 255);
				pdf.setFont("helvetica", "normal");
				pdf.setFontSize(8);
				pdf.text(
					"Meraki School of Higher Education",
					14,
					pageHeight - 13
				);
				pdf.setTextColor(242, 168, 16);
				pdf.setFont("helvetica", "bold");
				pdf.text(
					`Page ${data.pageNumber} of ${pdf.internal.getNumberOfPages()}`,
					pageWidth - 14,
					pageHeight - 13,
					{ align: "right" }
				);
				pdf.link(14, pageHeight - 16.5, 55, 6, { url: "https://merakiedu.in/medicalscience.php" });
			},
		});

		return pdf.output("blob");
	};
	preferenceListDownload.addEventListener("click", async () => {
		if (selectedEnquiries.size === 0) return;
		try {
			const url = URL.createObjectURL(await createPreferencePdf());
			const link = document.createElement("a");
			link.href = url;
			link.download = "meraki-preference-list.pdf";
			document.body.append(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(url), 1000);
		} catch (error) {
			console.error("Could not create preference PDF:", error);
			alert("PDF could not be generated. Please refresh the page and try again.");
		}
	});
	const appendPaginationControls = (totalItems, currentPage, onPageChange) => {
		const pageCount = Math.ceil(totalItems / institutePageSize);
		if (pageCount <= 1) return;

		const pagination = document.createElement("nav");
		pagination.className = "institute-pagination";
		pagination.setAttribute("aria-label", "Institute result pages");

		const addPageButton = (label, page, { disabled = false, current = false, ariaLabel = "" } = {}) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "institute-pagination__button";
			button.textContent = label;
			button.disabled = disabled;
			if (current) button.setAttribute("aria-current", "page");
			if (ariaLabel) {
				button.setAttribute("aria-label", ariaLabel);
			} else if (/^\d+$/.test(label)) {
				button.setAttribute("aria-label", `Page ${label}`);
			}
			button.addEventListener("click", () => {
				onPageChange(page);
				resultsList.scrollIntoView({ behavior: "smooth", block: "start" });
			});
			pagination.append(button);
		};

		const pageItems = [];
		if (pageCount <= 7) {
			for (let page = 1; page <= pageCount; page += 1) pageItems.push(page);
		} else if (currentPage <= 4) {
			pageItems.push(1, 2, 3, 4, 5, "ellipsis", pageCount);
		} else if (currentPage >= pageCount - 3) {
			pageItems.push(1, "ellipsis", pageCount - 4, pageCount - 3, pageCount - 2, pageCount - 1, pageCount);
		} else {
			pageItems.push(1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", pageCount);
		}

		addPageButton("‹", currentPage - 1, {
			disabled: currentPage === 1,
			ariaLabel: "Previous page",
		});
		pageItems.forEach((page) => {
			if (page === "ellipsis") {
				const ellipsis = document.createElement("span");
				ellipsis.className = "institute-pagination__ellipsis";
				ellipsis.setAttribute("aria-hidden", "true");
				ellipsis.textContent = "…";
				pagination.append(ellipsis);
				return;
			}
			addPageButton(String(page), page, { current: page === currentPage });
		});
		addPageButton("›", currentPage + 1, {
			disabled: currentPage === pageCount,
			ariaLabel: "Next page",
		});
		resultsList.append(pagination);
	};
	const createEnquirySelectionCheckbox = (institute, programName, displayName) => {
		const selectionKey = JSON.stringify([
			programName,
			String(institute.value || ""),
			String(institute.state || ""),
			String(institute.label || displayName),
		]);
		const checkbox = document.createElement("input");
		checkbox.type = "checkbox";
		checkbox.className = "institute-table__select";
		checkbox.dataset.selectionKey = selectionKey;
		checkbox.checked = selectedEnquiries.has(selectionKey);
		checkbox.setAttribute("aria-label", `Select ${displayName} for enquiry`);
		checkbox.addEventListener("change", () => {
			if (checkbox.checked) {
				selectedEnquiries.set(selectionKey, {
					name: displayName,
					program: programName,
					state: institute.state || "",
					instituteId: institute.value || "",
					label: String(institute.label || displayName),
					counsellingAuthority: getCounsellingAuthority({
						name: displayName,
						label: institute.label,
						state: institute.state,
						workbookRecord: institute.workbookRecord,
					}),
				});
			} else {
				selectedEnquiries.delete(selectionKey);
			}
			updateEnquirySelectionUI();
		});
		return checkbox;
	};
	const handleStateFilterChange = (event) => {
		const checkbox = event.target;
		if (!(checkbox instanceof HTMLInputElement) || checkbox.type !== "checkbox") return;
		const allStatesCheckbox = profileStateOptions.querySelector('input[value=""]');
		if (checkbox.value === "" && checkbox.checked) {
			profileStateOptions.querySelectorAll('input[type="checkbox"]:not([value=""])').forEach((option) => {
				option.checked = false;
			});
		} else if (checkbox.value !== "" && checkbox.checked) {
			allStatesCheckbox.checked = false;
		}
		const selectedStates = getSelectedStates();
		allStatesCheckbox.checked = selectedStates.length === 0;
		updateStateFilterLabel();

		if ((directoryProgram.value === "BDS" || directoryProgram.value === "BScNursing") && !results.hidden) {
			renderProfileDirectory();
		} else if (directoryProgram.value === "MBBS" && instituteType.value === "All" && workbookInstituteRecords.length && !results.hidden) {
			const filtered = selectedStates.length
				? workbookInstituteRecords.filter(({ state }) => matchesSelectedStates(state, selectedStates))
				: workbookInstituteRecords;
			mbbsCurrentPage = 1;
			mbbsCurrentInstitutes = filtered;
			renderMbbsCards(filtered, "All");
			resultsStatus.textContent = filtered.length
				? `Showing 1-${Math.min(institutePageSize, filtered.length)} of ${filtered.length} universities.`
				: `No universities found in ${selectedStates.join(", ")}.`;
		}
	};

	const renderMbbsCards = (institutes, selectedType) => {
		resultsList.replaceChildren();
		const headers = ["ENQUIRE", ...instituteTableHeaders];
		const table = createInstituteTable(headers);
		const tbody = table.tBodies[0];
		const pageCount = Math.ceil(institutes.length / institutePageSize);
		mbbsCurrentPage = Math.min(mbbsCurrentPage, Math.max(1, pageCount));
		const firstIndex = (mbbsCurrentPage - 1) * institutePageSize;

		institutes.slice(firstIndex, firstIndex + institutePageSize).forEach((institute, index) => {
			const instituteIndex = firstIndex + index;
			const workbookRecord = institute.workbookRecord;
			const name = workbookRecord?.["COLLEGE NAME"]
				|| institute.label?.replace(/\s*\(\d+\)\s*$/, "").trim()
				|| "";
			const row = tbody.insertRow();
			headers.forEach((header) => {
				const cell = row.insertCell();
				if (header === "S.NO") {
					cell.textContent = workbookRecord?.["S.NO"] || workbookRecord?.["S.NO."] || String(instituteIndex + 1);
				} else if (header === "STATE") {
					cell.textContent = institute.state || "-";
				} else if (header === "COLLEGE NAME") {
					const detailButton = document.createElement("button");
					detailButton.type = "button";
					detailButton.className = "institute-table__detail";
					detailButton.textContent = name;
					detailButton.addEventListener("click", () => {
						const fields = [
							["Program", "MBBS"],
							["Category", instituteTypes[selectedType]],
							["State", institute.state],
							...(workbookRecord ? Object.entries(workbookRecord)
								.filter(([key]) => !hiddenInstituteFields.has(key))
								.map(([key, value]) => [key, value]) : []),
						];
						renderDirectoryDialog(name, fields);
					});
					cell.append(detailButton);
				} else if (header === "ENQUIRE") {
					cell.className = "institute-table__select-cell";
					cell.append(createEnquirySelectionCheckbox(institute, "MBBS", name));
				} else {
					cell.textContent = workbookRecord?.[header] || "-";
				}
			});
		});
		resultsList.append(table);
		appendPaginationControls(institutes.length, mbbsCurrentPage, (page) => {
			mbbsCurrentPage = page;
			renderMbbsCards(institutes, selectedType);
			const firstResult = (mbbsCurrentPage - 1) * institutePageSize + 1;
			const lastResult = Math.min(mbbsCurrentPage * institutePageSize, institutes.length);
			resultsStatus.textContent = `Showing ${firstResult}-${lastResult} of ${institutes.length} universities.`;
		});
	};

	const renderWorkbookReference = () => {
		const workbookData = window.MBBS_WORKBOOK_DATA;
		if (!workbookData) return;

		counsellingAuthoritiesBody?.replaceChildren();
		(workbookData.stateCounselingAuthority || []).forEach((record) => {
			const row = counsellingAuthoritiesBody.insertRow();
			["S.NO", "STATE", "COUNSELING AUTHORITY", "OFFICIAL REGISTRATION LINK"].forEach((header) => {
				const cell = row.insertCell();
				const value = record[header] || "-";
				cell.textContent = value;
			});
		});

		cutoffReferenceBody?.replaceChildren();
		(workbookData.cutoffs || []).forEach((record) => {
			const row = cutoffReferenceBody.insertRow();
			["STATE", "1ST ROUND", "2ND ROUND", "3RD ROUND", "STRAY ROUND -1", "STRAY ROUND - 2", "STRAY ROUND -3", "STRAY ROUND -4"].forEach((header) => {
				const cell = row.insertCell();
				cell.textContent = record[header] || "-";
			});
		});
	};

	const updateDirectoryProgram = () => {
		const isBds = directoryProgram.value === "BDS";
		const isNursing = directoryProgram.value === "BScNursing";
		const isProfileProgram = isBds || isNursing;
		if (workbookReference) workbookReference.hidden = isProfileProgram;
		categoryField.hidden = isProfileProgram;
		institutePickerForm.classList.toggle("institute-picker__form--profile", isProfileProgram);
		instituteType.required = !isProfileProgram;
		if (isProfileProgram) instituteType.value = "";
		pickerKicker.textContent = isNursing ? "B.Sc. Nursing institute directory" : isBds ? "BDS institute directory" : "MBBS institute directory";
		pickerTitle.innerHTML = isNursing ? "Find your <em>nursing college.</em>" : isBds ? "Explore <em>dental colleges.</em>" : "Find your <em>university.</em>";
		pickerIntro.textContent = isNursing
			? "Browse MCC NEET UG 2025 B.Sc. Nursing profiles, search by institute or address, and open the official profile."
			: isBds
				? "Browse the MCC NEET UG 2025 BDS institute profiles, search by name or location, and open the official profile."
				: "Choose an institute category to explore the universities available.";
		pickerSubmit.firstChild.textContent = isNursing ? "Find nursing colleges " : isBds ? "Find BDS colleges " : "Find institutes ";
		profileFilters.hidden = !isProfileProgram;
		profileSourceNote.hidden = !isProfileProgram;
		profileStateOptions.closest(".profile-filters__field").hidden = false;
		profileSearch.placeholder = isNursing ? "e.g. nursing college, Delhi" : "e.g. dental college, Kerala";
		profileSourceNote.firstChild.textContent = `MCC NEET UG Counselling 2025 ${isNursing ? "B.Sc. Nursing" : "BDS"} listing, reproduced as published. Confirm each institute's current ${isNursing ? "nursing" : "BDS"} availability and details on the `;
		results.hidden = true;
		resultsList.replaceChildren();
		if (!isProfileProgram) renderWorkbookReference();
	};

	const renderProfileDirectory = (resetPage = true) => {
		const isNursing = directoryProgram.value === "BScNursing";
		const programName = isNursing ? "B.Sc. Nursing" : "BDS";
		const records = isNursing ? window.MCC_BSC_NURSING_INSTITUTES : window.MCC_BDS_INSTITUTES;
		if (!Array.isArray(records)) {
			resultsHeading.textContent = `${programName} institute profiles`;
			resultsStatus.textContent = `${programName} institute data could not be loaded. Please refresh the page and try again.`;
			return;
		}

		const query = profileSearch.value.trim().toLowerCase();
		const selectedStates = getSelectedStates();
		const institutes = records.filter(({ label, state: stateName }) => {
			const searchableName = String(label || "").replace(/\s*\(\d+\)\s*$/, "");
			return (!selectedStates.length || matchesSelectedStates(stateName, selectedStates))
				&& (!query || `${searchableName} ${stateName}`.toLowerCase().includes(query));
		});
		if (resetPage) profileCurrentPage = 1;
		profileCurrentInstitutes = institutes;

		const renderCards = () => {
			resultsList.replaceChildren();
			const table = createInstituteTable(["ENQUIRE", "S.NO", "COLLEGE NAME", "STATE", "OFFICIAL PROFILE", "BOND"]);
			const tbody = table.tBodies[0];
			const pageCount = Math.ceil(institutes.length / institutePageSize);
			profileCurrentPage = Math.min(profileCurrentPage, Math.max(1, pageCount));
			const firstIndex = (profileCurrentPage - 1) * institutePageSize;

			institutes.slice(firstIndex, firstIndex + institutePageSize).forEach((institute, index) => {
				const name = institute.label.replace(/\s*\(\d+\)\s*$/, "").trim();
				const row = tbody.insertRow();
				const selectionCell = row.insertCell();
				selectionCell.className = "institute-table__select-cell";
				selectionCell.append(createEnquirySelectionCheckbox(institute, programName, name));

				const serialCell = row.insertCell();
				serialCell.textContent = String(firstIndex + index + 1);

				const nameCell = row.insertCell();
				nameCell.className = "institute-table__name";
				const detailButton = document.createElement("button");
				detailButton.type = "button";
				detailButton.className = "institute-table__detail";
				detailButton.textContent = name;
				detailButton.addEventListener("click", () => openProfileDialog(institute, programName));
				nameCell.append(detailButton);

				const stateCell = row.insertCell();
				stateCell.textContent = institute.state || "-";
				const profileCell = row.insertCell();
				const profileLink = document.createElement("a");
				profileLink.href = institute.profileUrl;
				profileLink.target = "_blank";
				profileLink.rel = "noopener noreferrer";
				profileLink.textContent = "Open profile";
				profileCell.append(profileLink);
				const bondCell = row.insertCell();
				bondCell.textContent = institute.hasBondDocument ? "Available" : "Not listed";
			});
			resultsList.append(table);
			appendPaginationControls(institutes.length, profileCurrentPage, (page) => {
				profileCurrentPage = page;
				renderProfileDirectory(false);
			});
		};

		renderCards();
		resultsHeading.textContent = `${programName} institutes in MCC NEET UG Counselling 2025`;
		resultsStatus.textContent = institutes.length
			? `Showing ${Math.min((profileCurrentPage - 1) * institutePageSize + 1, institutes.length)}-${Math.min(profileCurrentPage * institutePageSize, institutes.length)} of ${institutes.length} matching ${programName} institutes.`
			: `No ${programName} institutes match your search. Try another name or state.`;
	};

	closeInstituteDialog.addEventListener("click", () => instituteDialog.close());
	instituteDialog.addEventListener("click", (event) => {
		if (event.target === instituteDialog) instituteDialog.close();
	});
	updateEnquirySelectionUI();
	floatingEnquiryTrigger.addEventListener("click", () => {
		enquiryFormStatus.textContent = "";
		updateEnquirySelectionUI();
		enquiryDialog.showModal();
	});
	closeEnquiryDialog.addEventListener("click", () => enquiryDialog.close());
	enquiryDialog.addEventListener("click", (event) => {
		if (event.target === enquiryDialog) enquiryDialog.close();
	});
	enquiryForm.addEventListener("submit", (event) => {
		event.preventDefault();
		enquiryFormStatus.textContent = "Preview only: your details are not sent or saved yet.";
	});

	directoryProgram.addEventListener("change", updateDirectoryProgram);
	profileSearch.addEventListener("input", () => {
		if (!results.hidden && (directoryProgram.value === "BDS" || directoryProgram.value === "BScNursing")) {
			renderProfileDirectory();
		} else if (!results.hidden && directoryProgram.value === "MBBS" && mbbsCurrentInstitutes.length) {
			const query = profileSearch.value.trim().toLowerCase();
			const filtered = mbbsCurrentInstitutes.filter(({ label, state: stateName, workbookRecord }) => {
				const searchableName = String(label || "").replace(/\s*\(\d+\)\s*$/, "");
				const searchableWorkbookValues = Object.entries(workbookRecord || {})
					.filter(([field]) => field !== "MCC ID")
					.map(([, value]) => value)
					.join(" ");
				return !query || `${searchableName} ${stateName} ${searchableWorkbookValues}`.toLowerCase().includes(query);
			});
			mbbsCurrentPage = 1;
			renderMbbsCards(filtered, instituteType.value);
			resultsStatus.textContent = filtered.length
				? `Showing 1-${Math.min(institutePageSize, filtered.length)} of ${filtered.length} institutes.`
				: "No institutes match your search.";
		}
	});
	profileStateOptions.addEventListener("change", handleStateFilterChange);
	updateDirectoryProgram();

	institutePickerForm.addEventListener("submit", (event) => {
		event.preventDefault();

		if (directoryProgram.value === "BDS" || directoryProgram.value === "BScNursing") {
			results.hidden = false;
			profileFilters.hidden = false;
			profileSourceNote.hidden = false;
			const records = directoryProgram.value === "BScNursing"
				? window.MCC_BSC_NURSING_INSTITUTES || []
				: window.MCC_BDS_INSTITUTES || [];
			renderStateOptions();
			renderProfileDirectory();
			return;
		}

		const selectedType = instituteType.value;
		if (!selectedType) {
			instituteType.focus();
			return;
		}

		results.hidden = false;
		profileFilters.hidden = false;
		profileSourceNote.hidden = true;
		profileSearch.placeholder = "Search by institute name or address";
		resultsList.replaceChildren();

		const staticRecords = window.MCC_INSTITUTES?.[selectedType];
		const workbookData = window.MBBS_WORKBOOK_DATA;
		let institutes;

		if (selectedType === "All" && workbookData?.states) {
			const staticAll = window.MCC_INSTITUTES?.All || [];
			const normalizeName = (name) => String(name || "")
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, "")
				.trim();

			institutes = [];
			Object.entries(workbookData.states).forEach(([stateName, records]) => {
				records.forEach((workbookRecord) => {
					const name = String(workbookRecord["COLLEGE NAME"] || "").trim();
					if (!name) return;
					const normalizedName = normalizeName(name);
					const match = staticAll.find(({ label }) => {
						const staticName = normalizeName(String(label || "").replace(/\s*\(\d+\)\s*$/, ""));
						return normalizedName && staticName &&
							(normalizedName === staticName
								|| (normalizedName.length > 18 && staticName.includes(normalizedName.slice(0, 18)))
								|| (staticName.length > 18 && normalizedName.includes(staticName.slice(0, 18))));
					});
					institutes.push({
						state: stateName,
						label: name,
						workbookRecord,
						value: match?.value || "",
						website: match?.website || "",
						affiliatinguniversity: match?.affiliatinguniversity || workbookRecord["COUNSELING AUTHORITY"] || "",
					});
				});
			});

			const mergedWorkbookNames = new Set(institutes.map(({ label }) => normalizeName(label)));
			staticAll.forEach((record) => {
				if (!record || record.value === "All" || typeof record.label !== "string") return;
				const normalizedName = normalizeName(record.label.replace(/\s*\(\d+\)\s*$/, ""));
				if (!normalizedName || mergedWorkbookNames.has(normalizedName)) return;

				institutes.push({
					state: "MCC listing",
					label: record.label.replace(/\s*\(\d+\)\s*$/, "").trim(),
					workbookRecord: null,
					value: record.value,
					website: record.website || "",
					affiliatinguniversity: record.affiliatinguniversity || "",
				});
			});

			renderStateOptions();
			workbookInstituteRecords = institutes;
		} else {
			institutes = Array.isArray(staticRecords)
				? staticRecords.filter(({ label, value }) =>
					typeof label === "string" && typeof value === "string" && value !== "All"
				)
				: [];
			workbookInstituteRecords = [];
		}
		const stateFilterField = profileStateOptions.closest(".profile-filters__field");
		stateFilterField.hidden = selectedType !== "All";

		if (!instituteTypes[selectedType]) {
			resultsHeading.textContent = "Universities";
			resultsStatus.textContent = "Institute data could not be loaded. Please refresh the page and try again.";
			return;
		}
		resultsHeading.textContent = instituteTypes[selectedType];

		if (institutes.length === 0) {
			resultsStatus.textContent = "No universities are listed for this category.";
			return;
		}

		mbbsCurrentPage = 1;
		mbbsCurrentInstitutes = institutes;
		renderMbbsCards(institutes, selectedType);
		resultsStatus.textContent = `Showing 1-${Math.min(institutePageSize, institutes.length)} of ${institutes.length} universities.`;
	});

	const requestedProgram = new URLSearchParams(window.location.search).get("program");
	if (requestedProgram === "BDS" || requestedProgram === "BScNursing") {
		directoryProgram.value = requestedProgram;
		updateDirectoryProgram();
		institutePickerForm.requestSubmit();
	}

	const requestedType = new URLSearchParams(window.location.search).get("type");
	if (directoryProgram.value !== "BDS" && directoryProgram.value !== "BScNursing" && requestedType && instituteTypes[requestedType]) {
		instituteType.value = requestedType;
		institutePickerForm.requestSubmit();
		results.scrollIntoView({ block: "start" });
	}
}

const directoryType = document.querySelector("#directory-type");

if (directoryType) {
	const instituteList = document.querySelector("#institute-list");
	const directoryStatus = document.querySelector("#directory-status");
	const instituteTypes = {
		All: "All institutes",
		AIC: "All India except Central University",
		CUN: "Central University",
		DUN: "Deemed University",
		ESI: "Employees State Insurance Scheme",
		AMS: "All India Institute of Medical Sciences (AIIMS)",
		JIP: "Jawaharlal Institute of Postgraduate Medical Education and Research (JIPMER)",
	};
	const instituteCategories = new Map();

	Object.entries(window.MCC_INSTITUTES || {}).forEach(([type, records]) => {
		if (type === "All" || !instituteTypes[type] || !Array.isArray(records)) return;
		records.forEach(({ value }) => {
			if (typeof value !== "string") return;
			const categories = instituteCategories.get(value) || [];
			if (!categories.includes(type)) categories.push(type);
			instituteCategories.set(value, categories);
		});
	});

	directoryType.addEventListener("change", () => {
		instituteList.replaceChildren();

		const selectedType = directoryType.value;
		if (!selectedType) {
			directoryStatus.textContent = "Select a type to see its MBBS institutes.";
			return;
		}

		const records = window.MCC_INSTITUTES?.[selectedType];
		if (!Array.isArray(records)) {
			directoryStatus.textContent = "Institute data could not be loaded. Please refresh the page and try again.";
			return;
		}

		const institutes = records.filter(({ label, value }) =>
			typeof label === "string" && typeof value === "string" && value !== "All"
		);

		if (institutes.length === 0) {
			directoryStatus.textContent = `No MBBS institutes are listed for ${instituteTypes[selectedType]}.`;
			return;
		}

		const fragment = document.createDocumentFragment();
		institutes.forEach(({ label, value }) => {
			const item = document.createElement("li");
			const type = document.createElement("span");
			type.className = "institute-list__type";
			const categories = selectedType === "All" ? instituteCategories.get(value) || [] : [selectedType];
			type.textContent = categories.map((category) => instituteTypes[category]).join(" · ") || instituteTypes.All;

			const name = document.createElement("span");
			name.className = "institute-list__name";
			name.textContent = label;

			const meta = document.createElement("span");
			meta.className = "institute-list__meta";
			meta.textContent = `MCC institute ID: ${value} · Program: MBBS`;

			item.append(type, name, meta);
			fragment.append(item);
		});

		instituteList.append(fragment);
		directoryStatus.textContent = `Showing ${institutes.length} MBBS ${institutes.length === 1 ? "institute" : "institutes"} for ${instituteTypes[selectedType]}.`;
	});
}
