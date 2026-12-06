"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

interface ApplicationRecord {
  id: string;
  trn_number: string;
  applicant_name: string;
  email: string;
  passport_number: string;
  visa_subclass: string;
  country: string;
  status: string;
  admin_note: string;
  approved_pdf_url?: string;
  approved_pdf_name?: string;
  form_data: any;
  created_at: string;
}

interface VfsAppointmentLetter {
  refNumber: string;
  applicantName: string;
  email: string;
  phone: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  destinationCountry: string;
  visaCategory: string;
  visaSubclass: string;
  vfsCenter: string;
  appointmentDate: string;
  timeSlot: string;
  biometricType: string;
  notes: string;
}

const NAV_DROPDOWN_OPTIONS: Record<string, string[]> = {
  "About us": [
    "Who we are",
    "Our functions",
    "Our portfolios",
    "Border Watch",
    "Countering foreign interference",
    "Careers",
  ],
  "Reports and publications": [
    "Reports",
    "Annual reports",
    "Budgets",
    "Corporate plans and reports",
    "Reviews and inquiries",
    "Submissions and discussion papers",
  ],
  "Research and statistics": [
    "Research",
    "Statistics",
    "Visa statistics",
    "Citizenship statistics",
    "Migration in Australia",
    "Survey of migrants",
  ],
  "Corporate information": [
    "Our commitments",
    "Plans, policies and charters",
    "Child safeguarding",
    "Governance and integrity",
    "Freedom of information",
    "Privacy and security",
  ],
  "Help and support": [
    "Contact us",
    "Departmental forms",
    "Online forms",
    "How to engage us",
    "Compliments, complaints and suggestions",
    "Visa and migration assistance",
  ],
  "News and media": [
    "Overview",
    "News archive",
    "Speeches",
    "Media",
    "On the record",
    "ABF newsroom",
  ],
};

const COMPANIES: Record<
  string,
  { name: string; fullName: string; address: string; state: string; postcode: string; abn: string; color: string }
> = {
  RTS: {
    name: "RTS Company",
    fullName: "RTS Australia Pty Ltd",
    address: "George Street, Sydney, Australia",
    state: "New South Wales",
    postcode: "2000",
    abn: "ABN 54 619 820 441",
    color: "#0b2d52",
  },
  PCL: {
    name: "PCL Construction",
    fullName: "Australian PCL Company Limited",
    address: "Canberra town city, Australia",
    state: "South Australia",
    postcode: "5000",
    abn: "ABN 48 612 904 118",
    color: "#154734",
  },
  BHP: {
    name: "BHP Group",
    fullName: "BHP Group Limited (Australia)",
    address: "171 Collins Street, Melbourne, Australia",
    state: "Victoria",
    postcode: "3000",
    abn: "ABN 49 004 028 077",
    color: "#e35205",
  },
  COSTA: {
    name: "Costa Group",
    fullName: "Costa Group Holdings Limited",
    address: "275 Robinsons Road, Ravenhall, Australia",
    state: "Victoria",
    postcode: "3023",
    abn: "ABN 68 151 363 129",
    color: "#0f5132",
  },
  CARGILL: {
    name: "Cargill Australia",
    fullName: "Cargill Australia Limited",
    address: "28 Freshwater Place, Southbank, Australia",
    state: "Victoria",
    postcode: "3006",
    abn: "ABN 42 004 684 173",
    color: "#007a33",
  },
  WOOLWORTHS: {
    name: "Woolworths Group",
    fullName: "Woolworths Group Limited",
    address: "1 Woolworths Way, Bella Vista, Australia",
    state: "New South Wales",
    postcode: "2153",
    abn: "ABN 88 000 014 675",
    color: "#178841",
  },
  COLES: {
    name: "Coles Group",
    fullName: "Coles Group Limited",
    address: "800 Toorak Road, Hawthorn East, Australia",
    state: "Victoria",
    postcode: "3123",
    abn: "ABN 11 004 089 936",
    color: "#e01a22",
  },
  JOHN_HOLLAND: {
    name: "John Holland",
    fullName: "John Holland Pty Ltd",
    address: "70 St Georges Terrace, Perth, Australia",
    state: "Western Australia",
    postcode: "6000",
    abn: "ABN 11 004 282 268",
    color: "#004b87",
  },
  DOWNER: {
    name: "Downer Group",
    fullName: "Downer EDI Limited",
    address: "Triniti Business Campus, North Ryde, Australia",
    state: "New South Wales",
    postcode: "2113",
    abn: "ABN 97 003 872 848",
    color: "#1a237e",
  },
};

const WORK_VISA_SUBCLASSES = [
  { code: "482", en: "Subclass 482 — Skills in Demand (Temporary Skill Shortage) Visa", feeAud: "AUD $4,015" },
  { code: "494", en: "Subclass 494 — Skilled Employer Sponsored Regional (Provisional) Visa", feeAud: "AUD $6,140" },
  { code: "186", en: "Subclass 186 — Employer Nomination Scheme (ENS) Permanent Work Visa", feeAud: "AUD $6,140" },
  { code: "485", en: "Subclass 485 — Temporary Graduate Visa", feeAud: "AUD $5,750" },
  { code: "500", en: "Subclass 500 — Student Visa", feeAud: "AUD $2,500" },
];

const JOB_CATEGORIES = [
  { id: "FOOD_PACKAGING", en: "Food Packaging Skilled Worker" },
  { id: "AGRICULTURE", en: "Agriculture & Horticulture Farm Worker" },
  { id: "HOSPITALITY", en: "Hospitality, Kitchen & Hotel Assistant" },
  { id: "WAREHOUSE", en: "Warehouse, Logistics & Forklift Operator" },
  { id: "CLEANING", en: "Commercial Cleaning & Facility Maintenance" },
  { id: "CONSTRUCTION", en: "General Construction & Site Labourer" },
  { id: "MECHANICAL", en: "Welder, Fitter & Mechanical Technician" },
  { id: "MINING_HEAVY", en: "Heavy Plant & Mining Operations Specialist" },
];

const VFS_CENTERS = [
  "Dhaka — Gulshan / Banani VAC",
  "Chattogram — Agrabad VAC",
  "Sylhet — Shahjalal Uposhohor VAC",
  "Khulna — KDA Avenue VAC",
  "Rajshahi — Shaheb Bazar VAC",
];

const VFS_TIME_SLOTS = [
  "08:30 AM – 09:00 AM",
  "09:00 AM – 09:30 AM",
  "10:00 AM – 10:30 AM",
  "11:00 AM – 11:30 AM",
  "01:30 PM – 02:00 PM",
  "02:30 PM – 03:00 PM",
];

type PaymentChannel = "bkash" | "nagad" | "rocket" | "bank";

const PAYMENT_CHANNELS: {
  id: PaymentChannel;
  label: string;
  accountInfo: string;
  activeBorder: string;
  activeBg: string;
}[] = [
  {
    id: "bkash",
    label: "bKash",
    accountInfo: "01700-000000",
    activeBorder: "#e2136e",
    activeBg: "#fce4ec",
  },
  {
    id: "nagad",
    label: "Nagad",
    accountInfo: "01800-000000",
    activeBorder: "#f36f21",
    activeBg: "#fff3e0",
  },
  {
    id: "rocket",
    label: "Rocket",
    accountInfo: "01900-000000-7",
    activeBorder: "#8c3494",
    activeBg: "#f3e5f5",
  },
  {
    id: "bank",
    label: "Bank Account",
    accountInfo: "20501234567890123",
    activeBorder: "#1b365d",
    activeBg: "#e8f0fe",
  },
];

// 17,000 BDT converted to AUD (~AUD $203.60)
const APPLICATION_FORM_FEE_AUD = "AUD $203.60";

/**
 * Renders PDF pages directly onto HTML <canvas> elements across desktop & mobile
 * so mobile browsers don't show an "Open" card instead of the document.
 */
function InlinePdfCanvas({ fileUrl, title }: { fileUrl: string; title: string }) {
  const canvasHolderRef = useRef<HTMLDivElement | null>(null);
  const [rendering, setRendering] = useState(true);
  const [fallbackNeeded, setFallbackNeeded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function drawPdfPages() {
      if (!fileUrl || !canvasHolderRef.current) return;
      setRendering(true);
      setFallbackNeeded(false);
      canvasHolderRef.current.innerHTML = "";

      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjsLib.getDocument({ url: fileUrl });
        const pdfDoc = await loadingTask.promise;

        for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber++) {
          if (cancelled) return;
          const page = await pdfDoc.getPage(pageNumber);
          const availableWidth = canvasHolderRef.current?.clientWidth || 340;
          const rawViewport = page.getViewport({ scale: 1 });
          const scale = Math.min((availableWidth - 12) / rawViewport.width, 1.75);
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = "100%";
          canvas.style.height = "auto";
          canvas.style.display = "block";
          canvas.style.marginBottom = "12px";
          canvas.style.border = "1px solid #cbd5e1";
          canvas.style.borderRadius = "4px";
          canvas.style.backgroundColor = "#ffffff";

          if (ctx) {
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
            canvasHolderRef.current?.appendChild(canvas);
          }
        }
      } catch {
        if (!cancelled) {
          setFallbackNeeded(true);
        }
      } finally {
        if (!cancelled) {
          setRendering(false);
        }
      }
    }

    drawPdfPages();
    return () => {
      cancelled = true;
    };
  }, [fileUrl]);

  return (
    <div
      style={{
        width: "100%",
        maxHeight: "540px",
        overflowY: "auto",
        backgroundColor: "#f1f5f9",
        padding: "10px",
        border: "1px solid #cbd5e1",
        borderRadius: "4px",
      }}
    >
      {rendering && (
        <div style={{ fontSize: "13px", color: "#0b2d52", fontWeight: "bold", padding: "8px 4px" }}>
          Loading {title} pages...
        </div>
      )}
      <div ref={canvasHolderRef} style={{ width: "100%" }} />
      {fallbackNeeded && (
        <div style={{ padding: "10px", backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "4px" }}>
          <div style={{ fontSize: "12.5px", color: "#334155", marginBottom: "8px" }}>
            Direct preview could not load in-frame. Open or download the document below:
          </div>
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-block",
              backgroundColor: "#0066b2",
              color: "#ffffff",
              padding: "6px 12px",
              borderRadius: "3px",
              fontSize: "12.5px",
              fontWeight: "bold",
              textDecoration: "none",
            }}
          >
            Open PDF Document
          </a>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [records, setRecords] = useState<ApplicationRecord[]>([]);
  const [siteImages, setSiteImages] = useState<Record<string, string>>({});
  const [siteLinks, setSiteLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"job" | "visa" | "vfs" | "home" | "list" | "inbox">("home");
  const [openNavMenu, setOpenNavMenu] = useState<string | null>(null);
  const [selectedNavOption, setSelectedNavOption] = useState<string | null>(null);

  // Search states
  const [siteSearch, setSiteSearch] = useState("");
  const [searchedPdfs, setSearchedPdfs] = useState<any[]>([]);
  const [activeMatchedCode, setActiveMatchedCode] = useState<string>("");
  const [pdfSearchError, setPdfSearchError] = useState("");
  const [searchingPdf, setSearchingPdf] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [selectedCompany, setSelectedCompany] = useState<string>("RTS");
  const [selectedVisaCode, setSelectedVisaCode] = useState<string>("482");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("FOOD_PACKAGING");
  const [dateFrom, setDateFrom] = useState("09 NOV 2026");

  // Application Form states
  const [surname, setSurname] = useState("");
  const [givenNames, setGivenNames] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [countryCode, setCountryCode] = useState("BGD");
  const [nationality, setNationality] = useState("BANGLADESHI");
  const [dob, setDob] = useState("");
  const [sex, setSex] = useState("MALE");
  const [placeOfBirth, setPlaceOfBirth] = useState("");
  const [nidNumber, setNidNumber] = useState("");
  const [dateOfIssue, setDateOfIssue] = useState("");
  const [dateOfExpiry, setDateOfExpiry] = useState("");
  const [issuingAuthority, setIssuingAuthority] = useState("DIP/DHAKA.");
  const [relationshipStatus, setRelationshipStatus] = useState("MARRIED");
  const [fathersName, setFathersName] = useState("");
  const [mothersName, setMothersName] = useState("");
  const [spouseName, setSpouseName] = useState("");
  const [permanentAddress, setPermanentAddress] = useState("");
  const [phone, setPhone] = useState("+8801");

  const [passportCopyFile, setPassportCopyFile] = useState<string>("");
  const [passportCopyFileName, setPassportCopyFileName] = useState<string>("");

  const [nidFrontFile, setNidFrontFile] = useState<string>("");
  const [nidFrontFileName, setNidFrontFileName] = useState<string>("");
  const [nidBackFile, setNidBackFile] = useState<string>("");
  const [nidBackFileName, setNidBackFileName] = useState<string>("");

  const [applicantPhoto, setApplicantPhoto] = useState<string>("");
  const [applicantPhotoName, setApplicantPhotoName] = useState<string>("");
  const [skillCertFile, setSkillCertFile] = useState<string>("");
  const [skillCertFileName, setSkillCertFileName] = useState<string>("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentChannel>("bkash");
  const [transactionId, setTransactionId] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState<string>("");
  const [paymentScreenshotName, setPaymentScreenshotName] = useState<string>("");

  // ==================== VISA APPLICATION FORM STATES ====================
  const [visaFirstName, setVisaFirstName] = useState("");
  const [visaMiddleName, setVisaMiddleName] = useState("");
  const [visaLastName, setVisaLastName] = useState("");
  const [visaDob, setVisaDob] = useState("");
  const [visaBirthCity, setVisaBirthCity] = useState("");
  const [visaBirthDistrict, setVisaBirthDistrict] = useState("");
  const [visaBirthCountry, setVisaBirthCountry] = useState("BANGLADESH");
  const [visaGender, setVisaGender] = useState("MALE");
  const [visaMaritalStatus, setVisaMaritalStatus] = useState("MARRIED");
  const [visaNationality, setVisaNationality] = useState("BANGLADESHI");
  const [visaPresentAddress, setVisaPresentAddress] = useState("");
  const [visaPermanentAddress, setVisaPermanentAddress] = useState("");
  const [visaPhone, setVisaPhone] = useState("+8801");
  const [visaEmail, setVisaEmail] = useState("");

  const [visaPassportNumber, setVisaPassportNumber] = useState("");
  const [visaPassportIssueDate, setVisaPassportIssueDate] = useState("");
  const [visaPassportExpiryDate, setVisaPassportExpiryDate] = useState("");
  const [visaPassportAuthority, setVisaPassportAuthority] = useState("DIP / BANGLADESH");
  const [previousPassportDetails, setPreviousPassportDetails] = useState("");

  const [travelPurpose, setTravelPurpose] = useState("WORK");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [accommodationDetails, setAccommodationDetails] = useState("");
  const [expenseBearer, setExpenseBearer] = useState("SPONSOR / COMPANY");

  const [currentOccupation, setCurrentOccupation] = useState("EMPLOYED");
  const [institutionName, setInstitutionName] = useState("");
  const [institutionAddress, setInstitutionAddress] = useState("");
  const [institutionPhone, setInstitutionPhone] = useState("");
  const [incomeAndSavings, setIncomeAndSavings] = useState("");

  const [visaFatherName, setVisaFatherName] = useState("");
  const [visaFatherDob, setVisaFatherDob] = useState("");
  const [visaFatherNationality, setVisaFatherNationality] = useState("BANGLADESHI");
  const [visaMotherName, setVisaMotherName] = useState("");
  const [visaMotherDob, setVisaMotherDob] = useState("");
  const [visaMotherNationality, setVisaMotherNationality] = useState("BANGLADESHI");
  const [visaSpouseInfo, setVisaSpouseInfo] = useState("");
  const [relativeContactInfo, setRelativeContactInfo] = useState("");

  const [visitedBefore, setVisitedBefore] = useState<"NO" | "YES">("NO");
  const [previousVisaRefused, setPreviousVisaRefused] = useState<"NO" | "YES">("NO");
  const [criminalOrImmigrationIssue, setCriminalOrImmigrationIssue] = useState<"NO" | "YES">("NO");
  const [communicableDiseaseFlag, setCommunicableDiseaseFlag] = useState<"NO" | "YES">("NO");

  const [visaPhotoFile, setVisaPhotoFile] = useState<string>("");
  const [visaPhotoFileName, setVisaPhotoFileName] = useState<string>("");
  const [visaDocFile, setVisaDocFile] = useState<string>("");
  const [visaDocFileName, setVisaDocFileName] = useState<string>("");

  const [visaPaymentMethod, setVisaPaymentMethod] = useState<PaymentChannel>("bkash");
  const [visaTransactionId, setVisaTransactionId] = useState("");
  const [visaPaymentScreenshot, setVisaPaymentScreenshot] = useState<string>("");
  const [visaPaymentScreenshotName, setVisaPaymentScreenshotName] = useState<string>("");

  // ==================== VFS GLOBAL BIOMETRIC APPOINTMENT STATES ====================
  const [vfsApplicantName, setVfsApplicantName] = useState("");
  const [vfsEmail, setVfsEmail] = useState("");
  const [vfsPhone, setVfsPhone] = useState("+8801");
  const [vfsNationality, setVfsNationality] = useState("BANGLADESHI");
  const [vfsPassportNumber, setVfsPassportNumber] = useState("");
  const [vfsPassportExpiry, setVfsPassportExpiry] = useState("");
  const [vfsDestinationCountry, setVfsDestinationCountry] = useState("AUSTRALIA");
  const [vfsVisaCategory, setVfsVisaCategory] = useState("Work / Skilled Migration");
  const [vfsVisaSubclass, setVfsVisaSubclass] = useState("Subclass 482");
  const [vfsCenter, setVfsCenter] = useState(VFS_CENTERS[0]);
  const [vfsAppointmentDate, setVfsAppointmentDate] = useState("");
  const [vfsTimeSlot, setVfsTimeSlot] = useState(VFS_TIME_SLOTS[0]);
  const [vfsBiometricType, setVfsBiometricType] = useState("10 Fingerprints + Digital Facial Photograph");
  const [vfsNotes, setVfsNotes] = useState("");
  const [vfsConsent, setVfsConsent] = useState(false);
  const [generatedVfsLetter, setGeneratedVfsLetter] = useState<VfsAppointmentLetter | null>(null);

  useEffect(() => {
    initPortal();
    const interval = setInterval(async () => {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      if (currentUser && currentUser.email) {
        loadRecords(currentUser.id, currentUser.email);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const initPortal = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !user.email) {
      router.push("/");
      return;
    }
    setUser(user);
    setVisaEmail(user.email);
    setVfsEmail(user.email);

    if (user.user_metadata?.full_name) {
      const upperFull = user.user_metadata.full_name.trim().toUpperCase();
      setVfsApplicantName(upperFull);
      const parts = upperFull.split(" ");
      if (parts.length > 1) {
        setSurname(parts[parts.length - 1]);
        setGivenNames(parts.slice(0, -1).join(" "));
        setVisaFirstName(parts[0] || "");
        setVisaLastName(parts[parts.length - 1] || "");
        if (parts.length > 2) {
          setVisaMiddleName(parts.slice(1, -1).join(" "));
        }
      } else {
        setGivenNames(parts[0] || "");
        setVisaFirstName(parts[0] || "");
      }
    }
    await Promise.all([loadRecords(user.id, user.email), loadSiteImages(), loadSiteLinks()]);
    setLoading(false);
  };

  const loadSiteImages = async () => {
    const { data } = await supabase.from("site_images").select("*");
    if (data) {
      const map: Record<string, string> = {};
      data.forEach((r: any) => {
        if (r.slot_key && r.image_url) {
          map[r.slot_key] = r.image_url;
        }
      });
      setSiteImages(map);
    }
  };

  const loadSiteLinks = async () => {
    const map: Record<string, string> = {};
    try {
      const { data: linksData, error } = await supabase.from("site_links").select("*");
      if (!error && linksData) {
        linksData.forEach((r: any) => {
          const key = r.link_key || r.slot_key || r.key;
          const url = r.url || r.link_url || r.target_url;
          if (key && url) {
            map[key] = url;
          }
        });
      }
    } catch {
      // ignore
    }

    try {
      const { data: imgRows } = await supabase.from("site_images").select("*");
      if (imgRows) {
        imgRows.forEach((r: any) => {
          const key = r.slot_key;
          const url = r.link_url || r.target_url;
          if (key && url && !map[key]) {
            map[key] = url;
          }
        });
      }
    } catch {
      // ignore
    }

    setSiteLinks(map);
  };

  const loadRecords = async (userId: string, userEmail: string) => {
    const { data, error } = await supabase
      .from("visa_applications")
      .select("*")
      .eq("user_id", userId)
      .eq("email", userEmail)
      .order("created_at", { ascending: false });
    if (!error && data) setRecords(data);
  };

  const handleSearchInputChange = (val: string) => {
    setSiteSearch(val);
    setPdfSearchError("");
  };

  const handleCustomCodeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawInput = siteSearch.trim();
    const cleanCode = rawInput.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

    if (!rawInput || !cleanCode) {
      setSearchedPdfs([]);
      setActiveMatchedCode("");
      setPdfSearchError("No matching record found.");
      return;
    }

    setSearchingPdf(true);
    setPdfSearchError("");

    const { data, error } = await supabase
      .from("document_links")
      .select("*")
      .or(`doc_code.eq.${cleanCode},applicant_name.ilike.%${rawInput}%`)
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      setSearchedPdfs([]);
      setActiveMatchedCode("");
      setPdfSearchError(`No document found for "${rawInput}".`);
    } else {
      setSearchedPdfs(data);
      setActiveMatchedCode(cleanCode);
      setPdfSearchError("");
    }
    setSearchingPdf(false);
  };

  const handleCancelSinglePdf = (pdfId: string) => {
    setSearchedPdfs((prev) => prev.filter((item) => item.id !== pdfId));
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setData: (val: string) => void,
    setName: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      alert("File size must be under 2.5 MB.");
      e.target.value = "";
      return;
    }
    setName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const generateRef = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 7; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return `EGP${code}`;
  };

  const generateVfsRef = () => {
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `VFS-BIO-${rand}`;
  };

  const formatPaymentLabel = (method: PaymentChannel) => {
    switch (method) {
      case "bkash":
        return "bKash";
      case "nagad":
        return "Nagad";
      case "rocket":
        return "Rocket";
      case "bank":
        return "Bank Account";
    }
  };

  const renderAdminLinkOrNode = (
    linkKey: string,
    children: React.ReactNode,
    style?: React.CSSProperties,
    fallbackOnClick?: () => void
  ) => {
    const href = siteLinks[linkKey];
    if (href) {
      const isExternal = href.startsWith("http://") || href.startsWith("https://");
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noreferrer" : undefined}
          style={{ textDecoration: "none", color: "inherit", ...style }}
        >
          {children}
        </a>
      );
    }

    if (fallbackOnClick) {
      return (
        <div onClick={fallbackOnClick} style={{ cursor: "pointer", ...style }}>
          {children}
        </div>
      );
    }

    return <div style={style}>{children}</div>;
  };

  // Logo-sized slot positioned directly below the main logo
  const belowLogoImage = siteImages.sub_logo || siteImages.logo_below || "";
  const renderBelowLogoSlot = (heightPx = 50) => {
    if (!belowLogoImage) return null;
    return renderAdminLinkOrNode(
      "sub_logo_link",
      <img
        src={belowLogoImage}
        alt="Logo Slot Image"
        style={{
          height: `${heightPx}px`,
          width: "auto",
          maxWidth: "150px",
          objectFit: "contain",
          borderRadius: "4px",
          border: "1px solid #cbd5e1",
          backgroundColor: "#ffffff",
          padding: "2px",
          display: "block",
        }}
      />,
      { marginTop: "6px", display: "inline-block" }
    );
  };

  const activeComp = COMPANIES[selectedCompany] || COMPANIES.RTS;
  const activeVisa = WORK_VISA_SUBCLASSES.find((v) => v.code === selectedVisaCode) || WORK_VISA_SUBCLASSES[0];
  const activeJobCat = JOB_CATEGORIES.find((c) => c.id === selectedCategoryId) || JOB_CATEGORIES[0];

  const inboxItems = records.filter(
    (r) =>
      ((r.status === "Granted" || r.status === "Approved") && r.approved_pdf_url) ||
      (r.admin_note &&
        r.admin_note.trim().length > 0 &&
        (r.status === "Granted" || r.status === "Approved" || r.status === "Refused"))
  );

  // Application Form submit
  const handleJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!transactionId.trim() || !paymentScreenshot) {
      setNotice({
        type: "error",
        text: `Please pay the ${APPLICATION_FORM_FEE_AUD} application fee and upload the transaction ID and payment screenshot before submitting.`,
      });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    try {
      const refNo = generateRef();
      const fullApplicantName = `${givenNames.trim()} ${surname.trim()}`.trim().toUpperCase();

      const { error } = await supabase.from("visa_applications").insert([
        {
          user_id: user.id,
          trn_number: refNo,
          applicant_name: fullApplicantName,
          email: user.email,
          passport_number: passportNumber.trim().toUpperCase(),
          visa_subclass: `Subclass ${activeVisa.code} — ${activeComp.name} (${activeJobCat.en})`,
          country: "BANGLADESH",
          status: "Submitted",
          admin_note: `Fee Paid: ${APPLICATION_FORM_FEE_AUD} (${formatPaymentLabel(paymentMethod)} | TrxID: ${transactionId.trim()}).`,
          form_data: {
            application_type: "JOB_APPLICATION",
            fee_amount: APPLICATION_FORM_FEE_AUD,
            company_key: selectedCompany,
            company_name: activeComp.name,
            company_full_name: activeComp.fullName,
            visa_subclass_code: activeVisa.code,
            job_position: activeJobCat.en,
            date_from: dateFrom.trim().toUpperCase(),
            surname: surname.trim().toUpperCase(),
            given_names: givenNames.trim().toUpperCase(),
            passport_number: passportNumber.trim().toUpperCase(),
            country_code: countryCode.trim().toUpperCase(),
            nationality: nationality.trim().toUpperCase(),
            dob: dob.trim().toUpperCase(),
            sex,
            place_of_birth: placeOfBirth.trim().toUpperCase(),
            nid_number: nidNumber.trim(),
            date_of_issue: dateOfIssue.trim().toUpperCase(),
            date_of_expiry: dateOfExpiry.trim().toUpperCase(),
            issuing_authority: issuingAuthority.trim().toUpperCase(),
            relationship_status: relationshipStatus,
            fathers_name: fathersName.trim().toUpperCase(),
            mothers_name: mothersName.trim().toUpperCase(),
            spouse_name: spouseName.trim().toUpperCase() || "N/A",
            permanent_address: permanentAddress.trim().toUpperCase(),
            phone: phone.trim(),
            passport_copy_file: passportCopyFile,
            passport_copy_file_name: passportCopyFileName,
            nid_front_file: nidFrontFile,
            nid_front_file_name: nidFrontFileName,
            nid_back_file: nidBackFile,
            nid_back_file_name: nidBackFileName,
            nid_card_file: nidFrontFile,
            applicant_photo: applicantPhoto,
            applicant_photo_name: applicantPhotoName,
            skill_cert_file: skillCertFile || "",
            skill_cert_file_name: skillCertFileName || "",
            payment_method: formatPaymentLabel(paymentMethod),
            transaction_id: transactionId.trim(),
            payment_screenshot: paymentScreenshot,
            payment_screenshot_name: paymentScreenshotName,
          },
        },
      ]);

      if (error) throw error;

      setNotice({
        type: "success",
        text: "Your application has been submitted successfully.",
      });
      setActiveTab("list");
      await loadRecords(user.id, user.email);
    } catch (err: any) {
      setNotice({ type: "error", text: err.message || "Error submitting application." });
    } finally {
      setSubmitting(false);
    }
  };

  // Visa Application Form submit
  const handleVisaFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!visaTransactionId.trim() || !visaPaymentScreenshot) {
      setNotice({
        type: "error",
        text: `Please pay the official visa fee (${activeVisa.feeAud}) and upload the transaction ID and payment screenshot before submitting.`,
      });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    try {
      const refNo = generateRef();
      const fullVisaName = [visaFirstName.trim(), visaMiddleName.trim(), visaLastName.trim()]
        .filter(Boolean)
        .join(" ")
        .toUpperCase();
      const fullBirthPlace = [visaBirthCity.trim(), visaBirthDistrict.trim(), visaBirthCountry.trim()]
        .filter(Boolean)
        .join(", ")
        .toUpperCase();

      const { error } = await supabase.from("visa_applications").insert([
        {
          user_id: user.id,
          trn_number: refNo,
          applicant_name: fullVisaName,
          email: (visaEmail.trim() || user.email).toLowerCase(),
          passport_number: visaPassportNumber.trim().toUpperCase(),
          visa_subclass: `Visa Application — ${activeVisa.en}`,
          country: visaBirthCountry.trim().toUpperCase() || "BANGLADESH",
          status: "Submitted",
          admin_note: `Official Visa Fee Paid: ${activeVisa.feeAud} (${formatPaymentLabel(visaPaymentMethod)} | TrxID: ${visaTransactionId.trim()}).`,
          form_data: {
            application_type: "VISA_APPLICATION",
            fee_amount: activeVisa.feeAud,
            visa_subclass_code: activeVisa.code,
            visa_subclass_label: activeVisa.en,
            personal_info: {
              first_name: visaFirstName.trim().toUpperCase(),
              middle_name: visaMiddleName.trim().toUpperCase(),
              last_name: visaLastName.trim().toUpperCase(),
              full_name: fullVisaName,
              dob: visaDob.trim().toUpperCase(),
              birth_city: visaBirthCity.trim().toUpperCase(),
              birth_district: visaBirthDistrict.trim().toUpperCase(),
              birth_country: visaBirthCountry.trim().toUpperCase(),
              birth_place_full: fullBirthPlace,
              gender: visaGender,
              marital_status: visaMaritalStatus,
              nationality: visaNationality.trim().toUpperCase(),
              present_address: visaPresentAddress.trim().toUpperCase(),
              permanent_address: visaPermanentAddress.trim().toUpperCase(),
              phone: visaPhone.trim(),
              email: visaEmail.trim() || user.email,
            },
            passport_details: {
              passport_number: visaPassportNumber.trim().toUpperCase(),
              issue_date: visaPassportIssueDate.trim().toUpperCase(),
              expiry_date: visaPassportExpiryDate.trim().toUpperCase(),
              issuing_authority: visaPassportAuthority.trim().toUpperCase(),
              previous_passport_details: previousPassportDetails.trim().toUpperCase() || "NONE",
            },
            travel_details: {
              purpose: travelPurpose,
              departure_date: departureDate.trim().toUpperCase(),
              return_date: returnDate.trim().toUpperCase(),
              accommodation_details: accommodationDetails.trim().toUpperCase(),
              expense_bearer: expenseBearer,
            },
            occupation_education_financial: {
              occupation: currentOccupation,
              institution_name: institutionName.trim().toUpperCase(),
              institution_address: institutionAddress.trim().toUpperCase(),
              institution_phone: institutionPhone.trim(),
              income_and_savings: incomeAndSavings.trim().toUpperCase(),
            },
            family_info: {
              father_name: visaFatherName.trim().toUpperCase(),
              father_dob: visaFatherDob.trim().toUpperCase() || "N/A",
              father_nationality: visaFatherNationality.trim().toUpperCase(),
              mother_name: visaMotherName.trim().toUpperCase(),
              mother_dob: visaMotherDob.trim().toUpperCase() || "N/A",
              mother_nationality: visaMotherNationality.trim().toUpperCase(),
              spouse_info: visaSpouseInfo.trim().toUpperCase() || "N/A",
              relative_contact_info: relativeContactInfo.trim().toUpperCase() || "N/A",
            },
            travel_history_and_security: {
              visited_before: visitedBefore,
              previous_visa_refused: previousVisaRefused,
              criminal_or_immigration_issue: criminalOrImmigrationIssue,
              communicable_disease_flag: communicableDiseaseFlag,
            },
            documents: {
              photo_file: visaPhotoFile,
              photo_file_name: visaPhotoFileName,
              supporting_doc_file: visaDocFile,
              supporting_doc_file_name: visaDocFileName,
            },
            payment_method: formatPaymentLabel(visaPaymentMethod),
            transaction_id: visaTransactionId.trim(),
            payment_screenshot: visaPaymentScreenshot,
            payment_screenshot_name: visaPaymentScreenshotName,
          },
        },
      ]);

      if (error) throw error;

      setNotice({
        type: "success",
        text: "Your visa application has been submitted successfully.",
      });
      setActiveTab("list");
      await loadRecords(user.id, user.email);
    } catch (err: any) {
      setNotice({ type: "error", text: err.message || "Error submitting visa application." });
    } finally {
      setSubmitting(false);
    }
  };

  // VFS Global Biometric Fingerprint & Appointment Letter submit
  const handleVfsBiometricSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!vfsConsent) {
      setNotice({
        type: "error",
        text: "Please confirm the biometric fingerprint and appointment consent checkbox before submitting.",
      });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    const refNumber = generateVfsRef();
    const letterPayload: VfsAppointmentLetter = {
      refNumber,
      applicantName: vfsApplicantName.trim().toUpperCase(),
      email: (vfsEmail.trim() || user.email).toLowerCase(),
      phone: vfsPhone.trim(),
      nationality: vfsNationality.trim().toUpperCase(),
      passportNumber: vfsPassportNumber.trim().toUpperCase(),
      passportExpiry: vfsPassportExpiry.trim().toUpperCase(),
      destinationCountry: vfsDestinationCountry.trim().toUpperCase(),
      visaCategory: vfsVisaCategory,
      visaSubclass: vfsVisaSubclass.trim().toUpperCase(),
      vfsCenter: vfsCenter,
      appointmentDate: vfsAppointmentDate.trim().toUpperCase(),
      timeSlot: vfsTimeSlot,
      biometricType: vfsBiometricType,
      notes: vfsNotes.trim().toUpperCase() || "NONE",
    };

    try {
      const { error } = await supabase.from("visa_applications").insert([
        {
          user_id: user.id,
          trn_number: refNumber,
          applicant_name: letterPayload.applicantName,
          email: letterPayload.email,
          passport_number: letterPayload.passportNumber,
          visa_subclass: `VFS Biometric Appointment — ${letterPayload.visaSubclass}`,
          country: letterPayload.destinationCountry,
          status: "Submitted",
          admin_note: `VFS Center: ${letterPayload.vfsCenter} | Date: ${letterPayload.appointmentDate} (${letterPayload.timeSlot}).`,
          form_data: {
            application_type: "VFS_BIOMETRIC_APPOINTMENT",
            ...letterPayload,
          },
        },
      ]);

      if (error) throw error;

      setGeneratedVfsLetter(letterPayload);
      setNotice({
        type: "success",
        text: `VFS Global Biometric Appointment Letter (${refNumber}) generated and saved successfully.`,
      });
      await loadRecords(user.id, user.email);
    } catch (err: any) {
      setNotice({ type: "error", text: err.message || "Error submitting VFS appointment request." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const renderFormBrandBanner = (titleText: string) => (
    <div
      style={{
        backgroundColor: "#f8fafc",
        borderBottom: "1px solid #cbd5e1",
        padding: "14px 18px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <div>
          {siteImages.site_logo ? (
            <img
              src={siteImages.site_logo}
              alt="Department Logo"
              style={{
                height: "52px",
                width: "auto",
                maxWidth: "150px",
                objectFit: "contain",
                borderRadius: "4px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                padding: "2px",
                display: "block",
              }}
            />
          ) : (
            <svg width="52" height="52" viewBox="0 0 50 50" fill="none" style={{ display: "block" }}>
              <rect width="50" height="50" rx="8" fill="#0b2d52" />
              <polygon
                points="25,7 27,13 33,12 29,17 33,22 27,21 25,27 23,21 17,22 21,17 17,12 23,13"
                stroke="#f7c244"
                strokeWidth="1.8"
                fill="none"
              />
              <path d="M13 38 C16 31, 34 31, 37 38" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          )}
          {renderBelowLogoSlot(52)}
        </div>
        <div>
          <div style={{ fontSize: "13px", color: "#0b2d52", fontWeight: "bold", lineHeight: "1.25" }}>
            Australia government.
          </div>
          <div style={{ height: "1px", backgroundColor: "#94a3b8", margin: "3px 0" }} />
          <div style={{ fontSize: "17px", fontWeight: "bold", color: "#0b2d52", lineHeight: "1.25" }}>
            Department of Home Affairs
          </div>
        </div>
      </div>

      <div style={{ fontSize: "12.5px", fontWeight: "bold", color: "#0066b2" }}>
        {titleText}
      </div>
    </div>
  );

  const renderVfsBrandHeader = (subtitleText: string) => (
    <div
      style={{
        backgroundColor: "#f0f7ff",
        borderBottom: "2px solid #003399",
        padding: "14px 18px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {siteImages.vfs_logo ? (
          <img
            src={siteImages.vfs_logo}
            alt="VFS Global Logo"
            style={{
              height: "52px",
              width: "auto",
              maxWidth: "150px",
              objectFit: "contain",
              borderRadius: "6px",
              border: "1px solid #bfdbfe",
              backgroundColor: "#ffffff",
              padding: "3px",
            }}
          />
        ) : (
          <div
            style={{
              height: "52px",
              minWidth: "52px",
              padding: "0 10px",
              borderRadius: "6px",
              backgroundColor: "#003399",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              fontSize: "13px",
              letterSpacing: "0.5px",
            }}
          >
            VFS
          </div>
        )}

        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "6px", lineHeight: "1.2" }}>
            <span style={{ fontSize: "21px", fontWeight: "bold", color: "#003399", letterSpacing: "0.4px" }}>
              VFS
            </span>
            <span style={{ fontSize: "21px", fontWeight: "bold", color: "#0072ce", letterSpacing: "0.4px" }}>
              Global
            </span>
          </div>
          <div style={{ fontSize: "12px", color: "#1e3a8a", fontWeight: "bold", marginTop: "2px" }}>
            {subtitleText}
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #93c5fd",
          color: "#003399",
          padding: "5px 12px",
          borderRadius: "4px",
          fontSize: "12px",
          fontWeight: "bold",
        }}
      >
        Biometric Fingerprint &amp; Appointment Letter
      </div>
    </div>
  );

  const renderPaymentBox = (
    titleText: string,
    selectedMethod: PaymentChannel,
    onSelectMethod: (m: PaymentChannel) => void,
    trxValue: string,
    onTrxChange: (val: string) => void,
    onScreenshotChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  ) => {
    const activeChannel = PAYMENT_CHANNELS.find((c) => c.id === selectedMethod) || PAYMENT_CHANNELS[0];

    return (
      <div style={{ backgroundColor: "#fff8e6", border: "1.5px solid #e0a800", padding: "14px", marginBottom: "16px" }}>
        <div style={{ fontWeight: "bold", color: "#856404", marginBottom: "8px", fontSize: "13.5px" }}>
          {titleText}
        </div>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
          {PAYMENT_CHANNELS.map((channel) => {
            const isSelected = selectedMethod === channel.id;
            return (
              <button
                key={channel.id}
                type="button"
                onClick={() => onSelectMethod(channel.id)}
                style={{
                  padding: "6px 14px",
                  fontWeight: "bold",
                  border: isSelected ? `2px solid ${channel.activeBorder}` : "1px solid #999",
                  backgroundColor: isSelected ? channel.activeBg : "#ffffff",
                  color: "#111827",
                  cursor: "pointer",
                  borderRadius: "3px",
                  fontSize: "12.5px",
                }}
              >
                {`${channel.label} (${channel.accountInfo})`}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: "12px", color: "#475569", marginBottom: "10px" }}>
          Selected Channel: <strong>{activeChannel.label}</strong> — Account: <strong>{activeChannel.accountInfo}</strong>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Transaction ID (TrxID) *</label>
            <input
              type="text"
              required
              value={trxValue}
              onChange={(e) => onTrxChange(e.target.value)}
              style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", backgroundColor: "#ffffff" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Payment Screenshot *</label>
            <input type="file" accept="image/*" required onChange={onScreenshotChange} style={{ fontSize: "12px" }} />
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Arial" }}>
        Loading Portal...
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#ffffff", fontFamily: "Arial, Helvetica, sans-serif", color: "#0b2d52" }}>
      {/* Top White Header */}
      <header style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "14px 28px", position: "relative" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px" }}>
          <div
            style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer" }}
            onClick={() => {
              setActiveTab("home");
              setOpenNavMenu(null);
            }}
          >
            <div>
              {siteImages.site_logo ? (
                <img
                  src={siteImages.site_logo}
                  alt="Logo"
                  style={{ height: "50px", width: "auto", maxWidth: "150px", objectFit: "contain", borderRadius: "4px", display: "block" }}
                />
              ) : (
                <svg width="50" height="50" viewBox="0 0 50 50" fill="none" style={{ display: "block" }}>
                  <rect width="50" height="50" rx="8" fill="#0b2d52" />
                  <polygon
                    points="25,7 27,13 33,12 29,17 33,22 27,21 25,27 23,21 17,22 21,17 17,12 23,13"
                    stroke="#f7c244"
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <path d="M13 38 C16 31, 34 31, 37 38" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              )}
              {renderBelowLogoSlot(50)}
            </div>
            <div>
              <div style={{ fontSize: "13px", color: "#0b2d52", fontWeight: "bold", lineHeight: "1.25" }}>
                Australia government.
              </div>
              <div style={{ height: "1px", backgroundColor: "#94a3b8", margin: "3px 0" }} />
              <div style={{ fontSize: "17px", fontWeight: "bold", color: "#0b2d52", lineHeight: "1.25" }}>
                Department of Home Affairs
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => {
                setActiveTab("home");
                setOpenNavMenu(null);
              }}
              style={{
                backgroundColor: activeTab === "home" ? "#0b2d52" : "#f1f5f9",
                color: activeTab === "home" ? "#ffffff" : "#0b2d52",
                border: "1px solid #cbd5e1",
                padding: "8px 14px",
                borderRadius: "4px",
                fontSize: "12.5px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("job");
                setOpenNavMenu(null);
              }}
              style={{
                backgroundColor: activeTab === "job" ? "#0b2d52" : "#0066b2",
                color: "#ffffff",
                border: "none",
                padding: "8px 14px",
                borderRadius: "4px",
                fontSize: "12.5px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Application Form
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("visa");
                setOpenNavMenu(null);
              }}
              style={{
                backgroundColor: activeTab === "visa" ? "#0b2d52" : "#0284c7",
                color: "#ffffff",
                border: "none",
                padding: "8px 14px",
                borderRadius: "4px",
                fontSize: "12.5px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Visa Application Form
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("vfs");
                setOpenNavMenu(null);
              }}
              style={{
                backgroundColor: activeTab === "vfs" ? "#003399" : "#0072ce",
                color: "#ffffff",
                border: "none",
                padding: "8px 14px",
                borderRadius: "4px",
                fontSize: "12.5px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              VFS Biometric Form
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("inbox");
                setOpenNavMenu(null);
              }}
              style={{
                backgroundColor: activeTab === "inbox" ? "#0b2d52" : "#e6f4ea",
                color: activeTab === "inbox" ? "#ffffff" : "#137333",
                border: "1px solid #137333",
                padding: "8px 14px",
                borderRadius: "4px",
                fontSize: "12.5px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {`Inbox (${inboxItems.length})`}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("list");
                setOpenNavMenu(null);
              }}
              style={{
                backgroundColor: activeTab === "list" ? "#0b2d52" : "#f1f5f9",
                color: activeTab === "list" ? "#ffffff" : "#0b2d52",
                border: "1px solid #cbd5e1",
                padding: "8px 14px",
                borderRadius: "4px",
                fontSize: "12.5px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {`My Applications (${records.length})`}
            </button>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  backgroundColor: "transparent",
                  border: "1px solid #dc2626",
                  color: "#dc2626",
                  padding: "6px 12px",
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                  borderRadius: "4px",
                }}
              >
                Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.push("/")}
                style={{
                  backgroundColor: "#0b2d52",
                  color: "#ffffff",
                  border: "none",
                  padding: "7px 14px",
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                  borderRadius: "4px",
                }}
              >
                Login
              </button>
            )}
          </div>
        </div>

        <nav
          style={{
            maxWidth: "1240px",
            margin: "14px auto 0 auto",
            paddingTop: "10px",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            gap: "24px",
            flexWrap: "wrap",
            fontSize: "14px",
            fontWeight: "bold",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              setOpenNavMenu(null);
            }}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              fontSize: "14px",
              fontWeight: "bold",
              color: activeTab === "home" && !openNavMenu ? "#0066b2" : "#0b2d52",
              cursor: "pointer",
            }}
          >
            Home
          </button>

          {Object.keys(NAV_DROPDOWN_OPTIONS).map((menuKey) => {
            const isOpen = openNavMenu === menuKey;
            return (
              <button
                key={menuKey}
                type="button"
                onClick={() => {
                  setActiveTab("home");
                  setOpenNavMenu(isOpen ? null : menuKey);
                }}
                style={{
                  background: "none",
                  border: "none",
                  padding: "4px 0",
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: isOpen ? "#0066b2" : "#0b2d52",
                  cursor: "pointer",
                }}
              >
                {menuKey} {isOpen ? "⌃" : "⌄"}
              </button>
            );
          })}
        </nav>

        {openNavMenu && (
          <div
            style={{
              maxWidth: "1240px",
              margin: "10px auto 0 auto",
              backgroundColor: "#f8fafc",
              border: "1px solid #cbd5e1",
              borderTop: "3px solid #0066b2",
              padding: "16px 20px",
              borderRadius: "4px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <strong style={{ fontSize: "15px", color: "#0b2d52" }}>{openNavMenu} — Options</strong>
              <button
                type="button"
                onClick={() => setOpenNavMenu(null)}
                style={{
                  backgroundColor: "#e2e8f0",
                  color: "#0b2d52",
                  border: "none",
                  padding: "4px 10px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  borderRadius: "3px",
                }}
              >
                ✕ Close
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px" }}>
              {(NAV_DROPDOWN_OPTIONS[openNavMenu] || []).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedNavOption(`${openNavMenu}: ${opt}`)}
                  style={{
                    textAlign: "left",
                    backgroundColor: selectedNavOption === `${openNavMenu}: ${opt}` ? "#0066b2" : "#ffffff",
                    color: selectedNavOption === `${openNavMenu}: ${opt}` ? "#ffffff" : "#0b2d52",
                    border: "1px solid #cbd5e1",
                    padding: "9px 12px",
                    fontSize: "13px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    borderRadius: "4px",
                  }}
                >
                  - {opt}
                </button>
              ))}
            </div>

            {selectedNavOption && selectedNavOption.startsWith(`${openNavMenu}:`) && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "10px 14px",
                  backgroundColor: "#e6eff5",
                  color: "#0b2d52",
                  fontSize: "13px",
                  borderRadius: "4px",
                }}
              >
                Selected Option: <strong>{selectedNavOption}</strong>
              </div>
            )}
          </div>
        )}
      </header>

      {/* ==================== APPLICATION FORM VIEW ==================== */}
      {activeTab === "job" && (
        <main style={{ maxWidth: "1180px", margin: "20px auto", padding: "0 16px" }}>
          {notice && (
            <div
              style={{
                padding: "12px 16px",
                marginBottom: "14px",
                border: notice.type === "success" ? "1px solid #3c763d" : "1px solid #d9534f",
                backgroundColor: notice.type === "success" ? "#f1f9f1" : "#fdf2f2",
                color: notice.type === "success" ? "#2b542c" : "#a94442",
                fontSize: "13.5px",
                fontWeight: "bold",
              }}
            >
              {notice.text}
            </div>
          )}

          <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc" }}>
            <div
              style={{
                backgroundColor: "#0b2d52",
                color: "#ffffff",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span>Application Form</span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("home")}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0b2d52",
                    border: "none",
                    padding: "5px 12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "12px",
                    borderRadius: "3px",
                  }}
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("inbox")}
                  style={{
                    backgroundColor: "#137333",
                    color: "#ffffff",
                    border: "none",
                    padding: "5px 12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "12px",
                    borderRadius: "3px",
                  }}
                >
                  {`Inbox (${inboxItems.length})`}
                </button>
              </div>
            </div>

            {renderFormBrandBanner("Official Application Form")}

            <div style={{ padding: "18px" }}>
              <form onSubmit={handleJobSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "12px", marginBottom: "16px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Select Company *</label>
                    <select value={selectedCompany} onChange={(e) => setSelectedCompany(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      {Object.entries(COMPANIES).map(([key, comp]) => (
                        <option key={key} value={key}>
                          {`${comp.name} (${comp.fullName})`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Work Visa Subclass *</label>
                    <select value={selectedVisaCode} onChange={(e) => setSelectedVisaCode(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      {WORK_VISA_SUBCLASSES.map((v) => (
                        <option key={v.code} value={v.code}>{v.en}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Job Category *</label>
                    <select value={selectedCategoryId} onChange={(e) => setSelectedCategoryId(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      {JOB_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.en}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "12px", marginBottom: "16px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Surname *</label>
                    <input type="text" required value={surname} onChange={(e) => setSurname(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Given Names *</label>
                    <input type="text" required value={givenNames} onChange={(e) => setGivenNames(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Passport Number *</label>
                    <input type="text" required value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Country Code *</label>
                    <input type="text" required value={countryCode} onChange={(e) => setCountryCode(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Nationality *</label>
                    <input type="text" required value={nationality} onChange={(e) => setNationality(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Date of Birth *</label>
                    <input type="text" required value={dob} onChange={(e) => setDob(e.target.value)} placeholder="18 JAN 1992" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Sex *</label>
                    <select value={sex} onChange={(e) => setSex(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      <option value="MALE">MALE</option>
                      <option value="FEMALE">FEMALE</option>
                      <option value="OTHER">OTHER</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Place of Birth *</label>
                    <input type="text" required value={placeOfBirth} onChange={(e) => setPlaceOfBirth(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>NID Number *</label>
                    <input type="text" required value={nidNumber} onChange={(e) => setNidNumber(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Date of Issue *</label>
                    <input type="text" required value={dateOfIssue} onChange={(e) => setDateOfIssue(e.target.value)} placeholder="19 MAR 2024" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Date of Expiry *</label>
                    <input type="text" required value={dateOfExpiry} onChange={(e) => setDateOfExpiry(e.target.value)} placeholder="18 MAR 2029" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Issuing Authority *</label>
                    <input type="text" required value={issuingAuthority} onChange={(e) => setIssuingAuthority(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Marital Status *</label>
                    <select value={relationshipStatus} onChange={(e) => setRelationshipStatus(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      <option value="MARRIED">MARRIED</option>
                      <option value="SINGLE">SINGLE</option>
                      <option value="DIVORCED">DIVORCED</option>
                      <option value="WIDOWED">WIDOWED</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Father&apos;s Name *</label>
                    <input type="text" required value={fathersName} onChange={(e) => setFathersName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Mother&apos;s Name *</label>
                    <input type="text" required value={mothersName} onChange={(e) => setMothersName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Spouse Name</label>
                    <input type="text" value={spouseName} onChange={(e) => setSpouseName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Phone Number *</label>
                    <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Expected Start Date *</label>
                    <input type="text" required value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Permanent Address *</label>
                    <input type="text" required value={permanentAddress} onChange={(e) => setPermanentAddress(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Passport Copy *</label>
                    <input type="file" accept="image/*,.pdf" required onChange={(e) => handleFileUpload(e, setPassportCopyFile, setPassportCopyFileName)} style={{ fontSize: "12px" }} />
                  </div>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>NID Front *</label>
                    <input type="file" accept="image/*,.pdf" required onChange={(e) => handleFileUpload(e, setNidFrontFile, setNidFrontFileName)} style={{ fontSize: "12px" }} />
                  </div>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>NID Back *</label>
                    <input type="file" accept="image/*,.pdf" required onChange={(e) => handleFileUpload(e, setNidBackFile, setNidBackFileName)} style={{ fontSize: "12px" }} />
                  </div>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Applicant Photo *</label>
                    <input type="file" accept="image/*" required onChange={(e) => handleFileUpload(e, setApplicantPhoto, setApplicantPhotoName)} style={{ fontSize: "12px" }} />
                  </div>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Skill Certificate (Optional)</label>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, setSkillCertFile, setSkillCertFileName)} style={{ fontSize: "12px" }} />
                  </div>
                </div>

                {renderPaymentBox(
                  `Application Processing Fee — ${APPLICATION_FORM_FEE_AUD} Required Before Submit`,
                  paymentMethod,
                  setPaymentMethod,
                  transactionId,
                  setTransactionId,
                  (e) => handleFileUpload(e, setPaymentScreenshot, setPaymentScreenshotName)
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    backgroundColor: "#0b2d52",
                    color: "#ffffff",
                    border: "none",
                    padding: "10px 24px",
                    fontWeight: "bold",
                    fontSize: "13.5px",
                    cursor: "pointer",
                  }}
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </form>
            </div>
          </div>
        </main>
      )}

      {/* ==================== VISA APPLICATION FORM VIEW ==================== */}
      {activeTab === "visa" && (
        <main style={{ maxWidth: "1180px", margin: "20px auto", padding: "0 16px" }}>
          {notice && (
            <div
              style={{
                padding: "12px 16px",
                marginBottom: "14px",
                border: notice.type === "success" ? "1px solid #3c763d" : "1px solid #d9534f",
                backgroundColor: notice.type === "success" ? "#f1f9f1" : "#fdf2f2",
                color: notice.type === "success" ? "#2b542c" : "#a94442",
                fontSize: "13.5px",
                fontWeight: "bold",
              }}
            >
              {notice.text}
            </div>
          )}

          <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc" }}>
            <div
              style={{
                backgroundColor: "#0b2d52",
                color: "#ffffff",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span>Visa Application Form — Official Fee: {activeVisa.feeAud}</span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("home")}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0b2d52",
                    border: "none",
                    padding: "5px 12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "12px",
                    borderRadius: "3px",
                  }}
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("inbox")}
                  style={{
                    backgroundColor: "#137333",
                    color: "#ffffff",
                    border: "none",
                    padding: "5px 12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "12px",
                    borderRadius: "3px",
                  }}
                >
                  {`Inbox (${inboxItems.length})`}
                </button>
              </div>
            </div>

            {renderFormBrandBanner("Official Visa Application Form")}

            <div style={{ padding: "18px" }}>
              <div
                style={{
                  backgroundColor: "#eff6ff",
                  border: "1px solid #93c5fd",
                  borderLeft: "4px solid #0066b2",
                  padding: "12px 14px",
                  marginBottom: "18px",
                  fontSize: "12.5px",
                  color: "#0b2d52",
                  lineHeight: "1.55",
                }}
              >
                <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
                  General Guidelines &amp; Precautions While Completing the Form:
                </div>
                <div>• <strong>Match with Passport:</strong> Full name, date of birth, and passport number must match the original passport 100%.</div>
                <div>• <strong>Accuracy &amp; Truthfulness:</strong> False, misleading, or inconsistent information may result in visa refusal.</div>
                <div>• <strong>Photo &amp; Documents:</strong> Upload clear digital photo and required documents, and keep a copy of your submitted application record.</div>
              </div>

              <form onSubmit={handleVisaFormSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px", marginBottom: "18px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Visa Subclass / Category *</label>
                    <select value={selectedVisaCode} onChange={(e) => setSelectedVisaCode(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      {WORK_VISA_SUBCLASSES.map((v) => (
                        <option key={v.code} value={v.code}>
                          {`${v.en} (${v.feeAud})`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Official Visa Application Charge (AUD)</label>
                    <input
                      type="text"
                      readOnly
                      value={activeVisa.feeAud}
                      style={{
                        width: "100%",
                        height: "32px",
                        padding: "2px 8px",
                        border: "1px solid #7f9db9",
                        backgroundColor: "#f1f5f9",
                        fontWeight: "bold",
                        color: "#0b2d52",
                      }}
                    />
                  </div>
                </div>

                {/* 1. Personal Information */}
                <div style={{ border: "1px solid #cbd5e1", padding: "14px", marginBottom: "16px", backgroundColor: "#fafbfc" }}>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0b2d52", marginBottom: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    1. Personal Information
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>First Name (As in Passport) *</label>
                      <input type="text" required value={visaFirstName} onChange={(e) => setVisaFirstName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Middle Name</label>
                      <input type="text" value={visaMiddleName} onChange={(e) => setVisaMiddleName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Last Name / Surname *</label>
                      <input type="text" required value={visaLastName} onChange={(e) => setVisaLastName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Date of Birth *</label>
                      <input type="text" required value={visaDob} onChange={(e) => setVisaDob(e.target.value)} placeholder="18 JAN 1992" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Birth City *</label>
                      <input type="text" required value={visaBirthCity} onChange={(e) => setVisaBirthCity(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Birth District *</label>
                      <input type="text" required value={visaBirthDistrict} onChange={(e) => setVisaBirthDistrict(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Birth Country *</label>
                      <input type="text" required value={visaBirthCountry} onChange={(e) => setVisaBirthCountry(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Gender *</label>
                      <select value={visaGender} onChange={(e) => setVisaGender(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="MALE">MALE</option>
                        <option value="FEMALE">FEMALE</option>
                        <option value="OTHER">OTHER</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Marital Status *</label>
                      <select value={visaMaritalStatus} onChange={(e) => setVisaMaritalStatus(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="MARRIED">MARRIED</option>
                        <option value="SINGLE">SINGLE</option>
                        <option value="DIVORCED">DIVORCED</option>
                        <option value="WIDOWED">WIDOWED</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Nationality *</label>
                      <input type="text" required value={visaNationality} onChange={(e) => setVisaNationality(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Phone Number *</label>
                      <input type="text" required value={visaPhone} onChange={(e) => setVisaPhone(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Email Address *</label>
                      <input type="email" required value={visaEmail} onChange={(e) => setVisaEmail(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Present Address *</label>
                      <input type="text" required value={visaPresentAddress} onChange={(e) => setVisaPresentAddress(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Permanent Address *</label>
                      <input type="text" required value={visaPermanentAddress} onChange={(e) => setVisaPermanentAddress(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                  </div>
                </div>

                {/* 2. Passport Details */}
                <div style={{ border: "1px solid #cbd5e1", padding: "14px", marginBottom: "16px", backgroundColor: "#fafbfc" }}>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0b2d52", marginBottom: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    2. Passport Details
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Passport Number *</label>
                      <input type="text" required value={visaPassportNumber} onChange={(e) => setVisaPassportNumber(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Date of Issue *</label>
                      <input type="text" required value={visaPassportIssueDate} onChange={(e) => setVisaPassportIssueDate(e.target.value)} placeholder="19 MAR 2024" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Expiry Date *</label>
                      <input type="text" required value={visaPassportExpiryDate} onChange={(e) => setVisaPassportExpiryDate(e.target.value)} placeholder="18 MAR 2029" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Issuing Authority / Country *</label>
                      <input type="text" required value={visaPassportAuthority} onChange={(e) => setVisaPassportAuthority(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Previous Passport Details (If Applicable)</label>
                      <input type="text" value={previousPassportDetails} onChange={(e) => setPreviousPassportDetails(e.target.value)} placeholder="Previous passport number, issue date & expiry date" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                  </div>
                </div>

                {/* 3. Travel Details */}
                <div style={{ border: "1px solid #cbd5e1", padding: "14px", marginBottom: "16px", backgroundColor: "#fafbfc" }}>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0b2d52", marginBottom: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    3. Travel Details
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Purpose of Travel *</label>
                      <select value={travelPurpose} onChange={(e) => setTravelPurpose(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="WORK">WORK / EMPLOYMENT</option>
                        <option value="TOURISM">TOURISM / TRAVEL</option>
                        <option value="STUDY">STUDY</option>
                        <option value="MEDICAL">MEDICAL</option>
                        <option value="FAMILY_VISIT">FAMILY / RELATIVES VISIT</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Intended Departure Date *</label>
                      <input type="text" required value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} placeholder="15 JAN 2027" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Intended Return Date *</label>
                      <input type="text" required value={returnDate} onChange={(e) => setReturnDate(e.target.value)} placeholder="15 JAN 2029" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Who Bears Travel Expenses *</label>
                      <select value={expenseBearer} onChange={(e) => setExpenseBearer(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="SPONSOR / COMPANY">SPONSOR / COMPANY</option>
                        <option value="SELF">SELF</option>
                        <option value="FAMILY">FAMILY</option>
                      </select>
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Accommodation Details (Hotel Address, Booking Info or Host Address &amp; Contact) *</label>
                      <input type="text" required value={accommodationDetails} onChange={(e) => setAccommodationDetails(e.target.value)} placeholder="Hotel address / booking reference or host address & phone number" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                  </div>
                </div>

                {/* 4. Occupation, Education & Financial Info */}
                <div style={{ border: "1px solid #cbd5e1", padding: "14px", marginBottom: "16px", backgroundColor: "#fafbfc" }}>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0b2d52", marginBottom: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    4. Occupation, Education &amp; Financial Info
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Current Occupation *</label>
                      <select value={currentOccupation} onChange={(e) => setCurrentOccupation(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="EMPLOYED">EMPLOYED</option>
                        <option value="BUSINESS">BUSINESS</option>
                        <option value="STUDENT">STUDENT</option>
                        <option value="HOMEMAKER">HOMEMAKER</option>
                        <option value="OTHER">OTHER</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Organization / Institution Name *</label>
                      <input type="text" required value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Organization Phone Number *</label>
                      <input type="text" required value={institutionPhone} onChange={(e) => setInstitutionPhone(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Income, Savings &amp; Source of Funds *</label>
                      <input type="text" required value={incomeAndSavings} onChange={(e) => setIncomeAndSavings(e.target.value)} placeholder="Monthly/annual income, bank balance & source of funds" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Organization / Institution Address *</label>
                      <input type="text" required value={institutionAddress} onChange={(e) => setInstitutionAddress(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                  </div>
                </div>

                {/* 5. Family Information */}
                <div style={{ border: "1px solid #cbd5e1", padding: "14px", marginBottom: "16px", backgroundColor: "#fafbfc" }}>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0b2d52", marginBottom: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    5. Family Information
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Father&apos;s Full Name *</label>
                      <input type="text" required value={visaFatherName} onChange={(e) => setVisaFatherName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Father&apos;s Date of Birth</label>
                      <input type="text" value={visaFatherDob} onChange={(e) => setVisaFatherDob(e.target.value)} placeholder="DD MMM YYYY" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Father&apos;s Nationality *</label>
                      <input type="text" required value={visaFatherNationality} onChange={(e) => setVisaFatherNationality(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Mother&apos;s Full Name *</label>
                      <input type="text" required value={visaMotherName} onChange={(e) => setVisaMotherName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Mother&apos;s Date of Birth</label>
                      <input type="text" value={visaMotherDob} onChange={(e) => setVisaMotherDob(e.target.value)} placeholder="DD MMM YYYY" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Mother&apos;s Nationality *</label>
                      <input type="text" required value={visaMotherNationality} onChange={(e) => setVisaMotherNationality(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Spouse Details (If Married)</label>
                      <input type="text" value={visaSpouseInfo} onChange={(e) => setVisaSpouseInfo(e.target.value)} placeholder="Full name, date of birth & nationality" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Relative Contact Details (Home or Destination)</label>
                      <input type="text" value={relativeContactInfo} onChange={(e) => setRelativeContactInfo(e.target.value)} placeholder="Name, relationship & contact details" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                    </div>
                  </div>
                </div>

                {/* 6. Travel History & Security Questions */}
                <div style={{ border: "1px solid #cbd5e1", padding: "14px", marginBottom: "16px", backgroundColor: "#fafbfc" }}>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0b2d52", marginBottom: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                    6. Travel History &amp; Security Questions (YES / NO)
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Visited Australia or Other Countries Before? *</label>
                      <select value={visitedBefore} onChange={(e) => setVisitedBefore(e.target.value as "NO" | "YES")} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="NO">NO</option>
                        <option value="YES">YES</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Any Previous Visa Refusal or Cancellation? *</label>
                      <select value={previousVisaRefused} onChange={(e) => setPreviousVisaRefused(e.target.value as "NO" | "YES")} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="NO">NO</option>
                        <option value="YES">YES</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Criminal Offence or Immigration Law Breach? *</label>
                      <select value={criminalOrImmigrationIssue} onChange={(e) => setCriminalOrImmigrationIssue(e.target.value as "NO" | "YES")} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="NO">NO</option>
                        <option value="YES">YES</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Communicable Disease or Serious Health Condition? *</label>
                      <select value={communicableDiseaseFlag} onChange={(e) => setCommunicableDiseaseFlag(e.target.value as "NO" | "YES")} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                        <option value="NO">NO</option>
                        <option value="YES">YES</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Digital Photo & Supporting Document Upload */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Digital Applicant Photo *</label>
                    <input type="file" accept="image/*" required onChange={(e) => handleFileUpload(e, setVisaPhotoFile, setVisaPhotoFileName)} style={{ fontSize: "12px" }} />
                  </div>
                  <div style={{ border: "1px solid #cbd5e1", padding: "10px" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Passport / Supporting Document *</label>
                    <input type="file" accept="image/*,.pdf" required onChange={(e) => handleFileUpload(e, setVisaDocFile, setVisaDocFileName)} style={{ fontSize: "12px" }} />
                  </div>
                </div>

                {renderPaymentBox(
                  `Official Visa Application Fee Payment — ${activeVisa.feeAud} (Australian Dollar Required Before Submit)`,
                  visaPaymentMethod,
                  setVisaPaymentMethod,
                  visaTransactionId,
                  setVisaTransactionId,
                  (e) => handleFileUpload(e, setVisaPaymentScreenshot, setVisaPaymentScreenshotName)
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    backgroundColor: "#0b2d52",
                    color: "#ffffff",
                    border: "none",
                    padding: "10px 24px",
                    fontWeight: "bold",
                    fontSize: "13.5px",
                    cursor: "pointer",
                  }}
                >
                  {submitting ? "Submitting..." : "Submit Visa Application"}
                </button>
              </form>
            </div>
          </div>
        </main>
      )}

      {/* ==================== VFS BIOMETRIC APPOINTMENT FORM VIEW ==================== */}
      {activeTab === "vfs" && (
        <main style={{ maxWidth: "1180px", margin: "20px auto", padding: "0 16px" }}>
          {notice && (
            <div
              style={{
                padding: "12px 16px",
                marginBottom: "14px",
                border: notice.type === "success" ? "1px solid #3c763d" : "1px solid #d9534f",
                backgroundColor: notice.type === "success" ? "#f1f9f1" : "#fdf2f2",
                color: notice.type === "success" ? "#2b542c" : "#a94442",
                fontSize: "13.5px",
                fontWeight: "bold",
              }}
            >
              {notice.text}
            </div>
          )}

          <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc" }}>
            <div
              style={{
                backgroundColor: "#003399",
                color: "#ffffff",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <span>VFS Global Biometric Fingerprint &amp; Appointment Letter</span>
              <button
                type="button"
                onClick={() => setActiveTab("home")}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#003399",
                  border: "none",
                  padding: "5px 12px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "12px",
                  borderRadius: "3px",
                }}
              >
                Home
              </button>
            </div>

            {renderVfsBrandHeader("Visa Application Centre Biometric Enrolment")}

            <div style={{ padding: "18px" }}>
              <form onSubmit={handleVfsBiometricSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "12px", marginBottom: "16px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Applicant Full Name *</label>
                    <input type="text" required value={vfsApplicantName} onChange={(e) => setVfsApplicantName(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Email Address *</label>
                    <input type="email" required value={vfsEmail} onChange={(e) => setVfsEmail(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Phone Number *</label>
                    <input type="text" required value={vfsPhone} onChange={(e) => setVfsPhone(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Nationality *</label>
                    <input type="text" required value={vfsNationality} onChange={(e) => setVfsNationality(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Passport Number *</label>
                    <input type="text" required value={vfsPassportNumber} onChange={(e) => setVfsPassportNumber(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Passport Expiry Date *</label>
                    <input type="text" required value={vfsPassportExpiry} onChange={(e) => setVfsPassportExpiry(e.target.value)} placeholder="18 MAR 2029" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Destination Country *</label>
                    <input type="text" required value={vfsDestinationCountry} onChange={(e) => setVfsDestinationCountry(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Visa Category *</label>
                    <input type="text" required value={vfsVisaCategory} onChange={(e) => setVfsVisaCategory(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Visa Subclass *</label>
                    <input type="text" required value={vfsVisaSubclass} onChange={(e) => setVfsVisaSubclass(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>VFS Centre *</label>
                    <select value={vfsCenter} onChange={(e) => setVfsCenter(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      {VFS_CENTERS.map((center) => (
                        <option key={center} value={center}>{center}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Appointment Date *</label>
                    <input type="text" required value={vfsAppointmentDate} onChange={(e) => setVfsAppointmentDate(e.target.value)} placeholder="20 DEC 2026" style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Time Slot *</label>
                    <select value={vfsTimeSlot} onChange={(e) => setVfsTimeSlot(e.target.value)} style={{ width: "100%", height: "32px", padding: "2px 8px", border: "1px solid #7f9db9" }}>
                      {VFS_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Biometric Type *</label>
                    <input type="text" required value={vfsBiometricType} onChange={(e) => setVfsBiometricType(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9" }} />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>Additional Notes</label>
                    <input type="text" value={vfsNotes} onChange={(e) => setVfsNotes(e.target.value)} style={{ width: "100%", height: "30px", padding: "2px 8px", border: "1px solid #7f9db9", textTransform: "uppercase" }} />
                  </div>
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12.5px", marginBottom: "14px", cursor: "pointer" }}>
                  <input type="checkbox" checked={vfsConsent} onChange={(e) => setVfsConsent(e.target.checked)} />
                  <span>I confirm my biometric fingerprint enrolment and appointment details are accurate.</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    backgroundColor: "#003399",
                    color: "#ffffff",
                    border: "none",
                    padding: "10px 22px",
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                    borderRadius: "4px",
                  }}
                >
                  {submitting ? "Generating..." : "Generate Biometric Appointment Letter"}
                </button>
              </form>

              {generatedVfsLetter && (
                <div style={{ marginTop: "20px", border: "2px solid #003399", padding: "16px", backgroundColor: "#f8fafc", borderRadius: "4px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                    <strong style={{ fontSize: "15px", color: "#003399" }}>
                      Appointment Confirmation — {generatedVfsLetter.refNumber}
                    </strong>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      style={{
                        backgroundColor: "#0066b2",
                        color: "#ffffff",
                        border: "none",
                        padding: "6px 14px",
                        fontSize: "12px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        borderRadius: "3px",
                      }}
                    >
                      Print Letter
                    </button>
                  </div>
                  <div style={{ fontSize: "13px", lineHeight: "1.6", color: "#1e293b" }}>
                    <div><strong>Applicant:</strong> {generatedVfsLetter.applicantName} ({generatedVfsLetter.passportNumber})</div>
                    <div><strong>Centre:</strong> {generatedVfsLetter.vfsCenter}</div>
                    <div><strong>Date &amp; Slot:</strong> {generatedVfsLetter.appointmentDate} — {generatedVfsLetter.timeSlot}</div>
                    <div><strong>Biometrics:</strong> {generatedVfsLetter.biometricType}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ==================== INBOX VIEW ==================== */}
      {activeTab === "inbox" && (
        <main style={{ maxWidth: "1180px", margin: "20px auto", padding: "0 16px" }}>
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc" }}>
            <div
              style={{
                backgroundColor: "#0b2d52",
                color: "#ffffff",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>Inbox ({inboxItems.length})</span>
              <button
                type="button"
                onClick={() => setActiveTab("home")}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#0b2d52",
                  border: "none",
                  padding: "4px 12px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
              >
                Home
              </button>
            </div>

            <div style={{ padding: "18px" }}>
              {inboxItems.length === 0 ? (
                <p style={{ margin: 0 }}>No inbox updates yet.</p>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {inboxItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        border: "1px solid #cbd5e1",
                        borderLeft: "4px solid #137333",
                        padding: "14px",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      <div style={{ fontWeight: "bold", fontSize: "14px", color: "#0b2d52" }}>
                        {`${item.trn_number} — ${item.applicant_name} (${item.status})`}
                      </div>
                      <div style={{ fontSize: "12.5px", color: "#334155", marginTop: "4px" }}>
                        {item.admin_note}
                      </div>
                      {item.approved_pdf_url && (
                        <div style={{ marginTop: "10px" }}>
                          <div style={{ marginBottom: "8px" }}>
                            <a
                              href={item.approved_pdf_url}
                              download={item.approved_pdf_name || "Approved_Document.pdf"}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: "#137333", fontWeight: "bold", fontSize: "13px" }}
                            >
                              {item.approved_pdf_name || "Download Approved PDF"}
                            </a>
                          </div>
                          <InlinePdfCanvas fileUrl={item.approved_pdf_url} title={item.approved_pdf_name || "Approved PDF"} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ==================== HOME VIEW ==================== */}
      {activeTab === "home" && (
        <div>
          <section
            style={{
              backgroundImage: siteImages.hero_bg
                ? `linear-gradient(rgba(11,45,82,0.72), rgba(11,45,82,0.82)), url(${siteImages.hero_bg})`
                : "linear-gradient(135deg, #0b2d52 0%, #0066b2 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              color: "#ffffff",
              padding: "48px 24px",
            }}
          >
            <div style={{ maxWidth: "1080px", margin: "0 auto", textAlign: "center" }}>
              <h1 style={{ fontSize: "38px", fontWeight: "bold", margin: "0 0 24px 0", letterSpacing: "0.3px" }}>
                Department of Home Affairs
              </h1>

              <form
                onSubmit={handleCustomCodeSearch}
                style={{
                  display: "flex",
                  maxWidth: "720px",
                  margin: "0 auto",
                  borderRadius: "8px",
                  overflow: "hidden",
                  border: "2px solid #38bdf8",
                  backgroundColor: "#ffffff",
                  boxShadow: "0 8px 24px rgba(2, 132, 199, 0.35)",
                }}
              >
                <input
                  type="text"
                  maxLength={40}
                  value={siteSearch}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  placeholder="Enter reference number or code..."
                  style={{
                    flex: 1,
                    height: "58px",
                    padding: "0 20px",
                    fontSize: "18px",
                    border: "none",
                    outline: "none",
                    color: "#0b2d52",
                    backgroundColor: "#ffffff",
                    fontWeight: "bold",
                    letterSpacing: "0.5px",
                  }}
                />
                <button
                  type="submit"
                  disabled={searchingPdf}
                  style={{
                    background: "linear-gradient(135deg, #0284c7 0%, #0b2d52 100%)",
                    color: "#ffffff",
                    border: "none",
                    padding: "0 22px",
                    fontSize: "15px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  {searchingPdf ? "..." : "🔍 Search"}
                </button>
              </form>

              {pdfSearchError && (
                <div
                  style={{
                    maxWidth: "720px",
                    margin: "14px auto 0 auto",
                    backgroundColor: "#fef2f2",
                    color: "#b91c1c",
                    padding: "12px 16px",
                    fontWeight: "bold",
                    fontSize: "14px",
                    borderRadius: "6px",
                    border: "1px solid #fca5a5",
                  }}
                >
                  {pdfSearchError}
                </div>
              )}

              {searchedPdfs.length > 0 && (
                <div style={{ maxWidth: "860px", margin: "18px auto 0 auto", display: "grid", gap: "16px", textAlign: "left" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                    <span style={{ fontSize: "14px", fontWeight: "bold", color: "#ffffff" }}>
                      {`Found PDFs (${searchedPdfs.length})${activeMatchedCode ? ` — ${activeMatchedCode}` : ""}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchedPdfs([]);
                        setActiveMatchedCode("");
                        setPdfSearchError("");
                      }}
                      style={{
                        backgroundColor: "#dc2626",
                        color: "#ffffff",
                        border: "none",
                        padding: "7px 16px",
                        fontWeight: "bold",
                        fontSize: "13px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      ✕ Close All PDFs
                    </button>
                  </div>

                  {searchedPdfs.map((pdfItem, idx) => (
                    <div
                      key={pdfItem.id}
                      style={{
                        backgroundColor: "#ffffff",
                        color: "#111",
                        padding: "16px",
                        border: "2px solid #10b981",
                        borderRadius: "4px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "10px",
                          marginBottom: "10px",
                          borderBottom: "1px solid #e5e7eb",
                          paddingBottom: "8px",
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: "16px", color: "#0b2d52" }}>
                            {`Document #${idx + 1} — Code: ${pdfItem.doc_code}`}
                          </strong>
                          <div style={{ fontSize: "12.5px", color: "#4b5563" }}>
                            {pdfItem.applicant_name} • {pdfItem.file_name}
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <a
                            href={pdfItem.file_url}
                            download={pdfItem.file_name}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              backgroundColor: "#137333",
                              color: "#fff",
                              padding: "7px 14px",
                              textDecoration: "none",
                              fontWeight: "bold",
                              fontSize: "12.5px",
                              borderRadius: "3px",
                            }}
                          >
                            Download PDF
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCancelSinglePdf(pdfItem.id)}
                            style={{
                              backgroundColor: "#dc2626",
                              color: "#ffffff",
                              border: "none",
                              padding: "7px 12px",
                              fontWeight: "bold",
                              fontSize: "12.5px",
                              borderRadius: "3px",
                              cursor: "pointer",
                            }}
                          >
                            ✕ Cancel
                          </button>
                        </div>
                      </div>
                      <InlinePdfCanvas fileUrl={pdfItem.file_url} title={`PDF #${idx + 1}`} />
                    </div>
                  ))}
                </div>
              )}

              <div
                style={{
                  maxWidth: "980px",
                  margin: "32px auto 0 auto",
                  backgroundColor: "#f7c244",
                  color: "#111827",
                  padding: "14px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  textAlign: "left",
                  fontSize: "13.5px",
                }}
              >
                <div style={{ fontSize: "22px", fontWeight: "bold" }}>▲</div>
                <div style={{ lineHeight: "1.5" }}>
                  <div>
                    - People impacted by regional travel updates can find more information on{" "}
                    {renderAdminLinkOrNode("alert_regional_visa", <strong>Regional Visa Information</strong>, { display: "inline", textDecoration: "underline" })}
                    .
                  </div>
                  <div>
                    - Applicants seeking overseas employment can check eligibility under{" "}
                    {renderAdminLinkOrNode("alert_skilled_migration", <strong>Skilled Migration &amp; Visa Support</strong>, { display: "inline", textDecoration: "underline" })}
                    .
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section style={{ backgroundColor: "#f3f6f8", padding: "40px 24px" }}>
            <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
              <h2 style={{ fontSize: "26px", fontWeight: "bold", color: "#0b2d52", margin: "0 0 20px 0" }}>
                Popular topics
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}>
                {[
                  {
                    linkKey: "topic_regional_visa",
                    tag: "Migration Services",
                    title: "Regional Visa & Family Support",
                    desc: "Find visa information to support applicants and families seeking international relocation.",
                    arrow: "›",
                  },
                  {
                    linkKey: "topic_skilled_occupation",
                    tag: "Immigration and citizenship",
                    title: "Skilled Occupation List",
                    desc: "The skilled occupation list summarises the occupations employers need to fill skill shortages.",
                    arrow: "↗",
                  },
                  {
                    linkKey: "topic_travel_refund",
                    tag: "Border & Customs",
                    title: "Tourist & Travel Refund Scheme",
                    desc: "Learn about customs declarations, travel clearances, and duty refund eligibility.",
                    arrow: "↗",
                  },
                ].map((item, i) =>
                  renderAdminLinkOrNode(
                    item.linkKey,
                    <div>
                      <div style={{ fontSize: "12.5px", color: "#475569", marginBottom: "8px" }}>ⓘ {item.tag}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <h3 style={{ fontSize: "18px", margin: 0, color: "#0b2d52" }}>{item.title}</h3>
                        <span style={{ fontSize: "20px", color: "#0066b2", fontWeight: "bold" }}>{item.arrow}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: "13.5px", color: "#334155", lineHeight: "1.5" }}>{item.desc}</p>
                    </div>,
                    { padding: "24px", borderRight: i < 2 ? "1px solid #e2e8f0" : "none", display: "block" }
                  )
                )}
              </div>
            </div>
          </section>

          <section style={{ padding: "40px 24px", backgroundColor: "#ffffff" }}>
            <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
              <h2 style={{ fontSize: "26px", fontWeight: "bold", color: "#0b2d52", margin: "0 0 20px 0" }}>
                Portfolio functions
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "12px" }}>
                {[
                  { key: "card_1", linkKey: "portfolio_immigration", title: "Immigration and citizenship", bg: "linear-gradient(180deg, #f59e0b 0%, #78350f 100%)" },
                  { key: "card_2", linkKey: "portfolio_travel", title: "Travel and crossing the border", bg: "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)" },
                  { key: "card_3", linkKey: "portfolio_cohesion", title: "Social cohesion", bg: "linear-gradient(180deg, #0284c7 0%, #1e3a8a 100%)" },
                  { key: "card_4", linkKey: "portfolio_security", title: "National security", bg: "linear-gradient(180deg, #facc15 0%, #ca8a04 100%)" },
                ].map((c) =>
                  renderAdminLinkOrNode(
                    c.linkKey,
                    <span>{c.title}</span>,
                    {
                      height: "340px",
                      backgroundImage: siteImages[c.key]
                        ? `linear-gradient(to top, rgba(0,0,0,0.75) 15%, rgba(0,0,0,0.05) 60%), url(${siteImages[c.key]})`
                        : c.bg,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      display: "flex",
                      alignItems: "flex-end",
                      padding: "20px",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "18px",
                    }
                  )
                )}
              </div>
            </div>
          </section>

          <section style={{ backgroundColor: "#e6eff0", padding: "36px 24px" }}>
            <div style={{ maxWidth: "1180px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "32px" }}>
              {renderAdminLinkOrNode(
                "border_watch",
                <>
                  <div style={{ fontSize: "28px" }}>⚑</div>
                  <div>
                    <h3 style={{ margin: "0 0 6px 0", fontSize: "19px", color: "#0b2d52" }}>Border Watch - make a report</h3>
                    <p style={{ margin: 0, fontSize: "13.5px", color: "#334155", lineHeight: "1.5" }}>
                      If it doesn&apos;t feel right, flag it anonymously with Border Watch. Report suspicious immigration, customs and border related activity.
                    </p>
                  </div>
                </>,
                { borderBottom: "3px solid #0097a7", paddingBottom: "18px", display: "flex", gap: "16px", alignItems: "flex-start" }
              )}

              {renderAdminLinkOrNode(
                "support_hotline",
                <>
                  <div style={{ fontSize: "28px" }}>📱</div>
                  <div>
                    <h3 style={{ margin: "0 0 6px 0", fontSize: "19px", color: "#0b2d52" }}>Security &amp; Support Hotline</h3>
                    <p style={{ margin: 0, fontSize: "13.5px", color: "#334155", lineHeight: "1.5" }}>
                      If it doesn&apos;t add up, speak up. Call our 24/7 Applicant &amp; Security Support Hotline.
                    </p>
                  </div>
                </>,
                { borderBottom: "3px solid #0097a7", paddingBottom: "18px", display: "flex", gap: "16px", alignItems: "flex-start" }
              )}
            </div>
          </section>

          <section style={{ padding: "44px 24px", backgroundColor: "#ffffff" }}>
            <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
              <h2 style={{ fontSize: "26px", fontWeight: "bold", color: "#0b2d52", margin: "0 0 22px 0" }}>News and updates</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", alignItems: "start" }}>
                <div
                  style={{
                    height: "210px",
                    backgroundImage: siteImages.news_1 ? `url(${siteImages.news_1})` : "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    borderRadius: "4px",
                  }}
                />
                <div>
                  <div style={{ fontSize: "12px", color: "#475569", marginBottom: "6px" }}>
                    <strong>Immi • 18 Nov 2026</strong>
                  </div>
                  <h3 style={{ fontSize: "20px", margin: "0 0 10px 0", color: "#0b2d52" }}>SkillSelect is moving to ImmiAccount</h3>
                  <p style={{ fontSize: "13.5px", color: "#334155", lineHeight: "1.5", margin: "0 0 16px 0" }}>
                    From 28 November 2026, a new SkillSelect portal will be available through ImmiAccount to manage and submit EOIs for points-tested visas.
                  </p>
                  {renderAdminLinkOrNode(
                    "news_skillselect_more",
                    <span>Read more ›</span>,
                    { display: "inline-block", backgroundColor: "#0066b2", color: "#ffffff", padding: "8px 16px", fontSize: "13px", fontWeight: "bold" }
                  )}
                </div>
                <div style={{ borderLeft: "1px solid #e2e8f0", paddingLeft: "20px" }}>
                  {renderAdminLinkOrNode(
                    "news_omara_update",
                    <>
                      <div style={{ fontSize: "12px", color: "#475569" }}>
                        <strong>OMARA • 16 Nov 2026</strong>
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: "bold", color: "#0066b2", marginTop: "4px" }}>Migration agents compliance update</div>
                    </>,
                    { marginBottom: "18px", paddingBottom: "14px", borderBottom: "1px solid #e2e8f0", display: "block" }
                  )}
                  {renderAdminLinkOrNode(
                    "news_biometric_app",
                    <>
                      <div style={{ fontSize: "12px", color: "#475569" }}>
                        <strong>Immi • 18 Nov 2026</strong>
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: "bold", color: "#0066b2", marginTop: "4px" }}>Digital Biometric App now available in 52 countries</div>
                    </>,
                    { display: "block" }
                  )}
                </div>
              </div>
            </div>
          </section>

          <section style={{ padding: "36px 24px", backgroundColor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
            <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
              <h2 style={{ fontSize: "26px", fontWeight: "bold", color: "#0b2d52", margin: "0 0 20px 0" }}>Our other websites</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", alignItems: "center" }}>
                {renderAdminLinkOrNode(
                  "other_web_featured",
                  <>
                    <div style={{ fontWeight: "bold", fontSize: "16px", marginBottom: "8px" }}>National Security &amp; Infrastructure</div>
                    <div style={{ fontSize: "13px", color: "#e2e8f0", lineHeight: "1.5" }}>
                      Protecting critical infrastructure, border integrity, and international migration standards.
                    </div>
                  </>,
                  {
                    height: "210px",
                    backgroundImage: siteImages.other_web
                      ? `linear-gradient(rgba(11,45,82,0.75), rgba(11,45,82,0.85)), url(${siteImages.other_web})`
                      : "linear-gradient(135deg, #0b2d52 0%, #1e293b 100%)",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    color: "#ffffff",
                    padding: "22px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }
                )}

                <div style={{ display: "grid", gap: "12px", fontSize: "13.5px", fontWeight: "bold", color: "#0066b2" }}>
                  {renderAdminLinkOrNode("other_web_1", <span>National Security ↗</span>)}
                  {renderAdminLinkOrNode("other_web_2", <span>Critical Infrastructure Security Centre ↗</span>)}
                  {renderAdminLinkOrNode("other_web_3", <span>AusCheck Verification ↗</span>)}
                  {renderAdminLinkOrNode("other_web_4", <span>Office of Migration Agents Registration ↗</span>)}
                  {renderAdminLinkOrNode("other_web_5", <span>Protective Security Policy Framework ↗</span>)}
                </div>

                <div style={{ display: "grid", gap: "12px", fontSize: "13.5px", fontWeight: "bold", color: "#0066b2" }}>
                  {renderAdminLinkOrNode("other_web_6", <span>Hosting Certification Framework ↗</span>)}
                  {renderAdminLinkOrNode("other_web_7", <span>Disaster Assist Portal ↗</span>)}
                  {renderAdminLinkOrNode("other_web_8", <span>Harmony &amp; Community Week ↗</span>)}
                  {renderAdminLinkOrNode("other_web_9", <span>Act Now. Stay Secure ↗</span>)}
                  {renderAdminLinkOrNode("other_web_10", <span>Smart Move Employment ↗</span>)}
                </div>
              </div>
            </div>
          </section>

          <footer style={{ backgroundColor: "#e6eff0", borderTop: "1px solid #cbd5e1", paddingTop: "36px" }}>
            <div
              style={{
                maxWidth: "1180px",
                margin: "0 auto",
                padding: "0 24px 32px 24px",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "24px",
              }}
            >
              <div>
                <h3 style={{ marginTop: 0, color: "#0b2d52" }}>Contact</h3>
                <p style={{ fontSize: "13px", color: "#334155" }}>
                  Do you have a question, feedback or a complaint? Let us help you find the right answer.
                </p>
                {siteLinks.footer_contact_us ? (
                  <a
                    href={siteLinks.footer_contact_us}
                    target={siteLinks.footer_contact_us.startsWith("http") ? "_blank" : undefined}
                    rel={siteLinks.footer_contact_us.startsWith("http") ? "noreferrer" : undefined}
                    style={{
                      display: "inline-block",
                      textDecoration: "none",
                      border: "1px solid #0066b2",
                      backgroundColor: "transparent",
                      color: "#0066b2",
                      padding: "8px 24px",
                      fontWeight: "bold",
                      cursor: "pointer",
                    }}
                  >
                    Contact us
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveTab("job")}
                    style={{
                      border: "1px solid #0066b2",
                      backgroundColor: "transparent",
                      color: "#0066b2",
                      padding: "8px 24px",
                      fontWeight: "bold",
                      cursor: "pointer",
                    }}
                  >
                    Contact us
                  </button>
                )}
              </div>

              <div>
                <h3 style={{ marginTop: 0, color: "#0b2d52" }}>Portfolio Services</h3>
                <div style={{ display: "grid", gap: "8px", fontSize: "13px", color: "#0066b2" }}>
                  {renderAdminLinkOrNode("service_migration", <span>Migration &amp; Visa Services</span>)}
                  {renderAdminLinkOrNode("service_border", <span>Border Force &amp; Customs</span>)}
                  {renderAdminLinkOrNode("service_security", <span>National &amp; Transport Security</span>)}
                  {renderAdminLinkOrNode("service_cyber", <span>Cyber Security &amp; Multicultural Affairs</span>)}
                </div>
              </div>

              <div>
                <h3 style={{ marginTop: 0, color: "#0b2d52" }}>What we do</h3>
                <div style={{ display: "grid", gap: "8px", fontSize: "13px", color: "#0066b2" }}>
                  {renderAdminLinkOrNode("what_we_do_who", <span>Who we are</span>)}
                  {renderAdminLinkOrNode("what_we_do_careers", <span>Careers</span>)}
                  {renderAdminLinkOrNode("what_we_do_contact", <span>Contact us</span>)}
                  {renderAdminLinkOrNode("what_we_do_contracts", <span>Entity Contracts &amp; Reports</span>)}
                </div>
              </div>
            </div>

            <div
              style={{
                height: "86px",
                backgroundImage: siteImages.footer_art
                  ? `url(${siteImages.footer_art})`
                  : "repeating-linear-gradient(45deg, #0b2d52, #0b2d52 20px, #0072ce 20px, #0072ce 40px, #f7c244 40px, #f7c244 60px)",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />

            <div style={{ backgroundColor: "#0b2d52", color: "#ffffff", padding: "22px 24px", fontSize: "12.5px" }}>
              <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
                <p style={{ margin: "0 0 12px 0", lineHeight: "1.5" }}>
                  We acknowledge traditional communities and their continuing connection to land, sea, and culture, paying respects to elders past and present.
                </p>
                <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", color: "#cfe2f3" }}>
                  {renderAdminLinkOrNode("legal_privacy_statement", <span>Web privacy statement</span>)}
                  {renderAdminLinkOrNode("legal_accessibility", <span>Accessibility of this website</span>)}
                  {renderAdminLinkOrNode("legal_access_info", <span>Access to information</span>)}
                  {renderAdminLinkOrNode("legal_copyright", <span>Copyright and disclaimer</span>)}
                  {renderAdminLinkOrNode("legal_privacy", <span>Privacy</span>)}
                </div>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* ==================== MY APPLICATIONS VIEW ==================== */}
      {activeTab === "list" && (
        <main style={{ maxWidth: "1180px", margin: "20px auto", padding: "0 16px" }}>
          {notice && (
            <div
              style={{
                padding: "12px 16px",
                marginBottom: "14px",
                border: notice.type === "success" ? "1px solid #3c763d" : "1px solid #d9534f",
                backgroundColor: notice.type === "success" ? "#f1f9f1" : "#fdf2f2",
                color: notice.type === "success" ? "#2b542c" : "#a94442",
                fontSize: "13.5px",
                fontWeight: "bold",
              }}
            >
              {notice.text}
            </div>
          )}

          <div style={{ backgroundColor: "#ffffff", border: "1px solid #b8c2cc" }}>
            <div
              style={{
                backgroundColor: "#0b2d52",
                color: "#ffffff",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>My Applications</span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("home")}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0b2d52",
                    border: "none",
                    padding: "4px 12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("inbox")}
                  style={{
                    backgroundColor: "#137333",
                    color: "#ffffff",
                    border: "none",
                    padding: "4px 12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  {`Inbox (${inboxItems.length})`}
                </button>
              </div>
            </div>

            <div style={{ padding: "18px", overflowX: "auto" }}>
              {records.length === 0 ? (
                <p style={{ margin: 0 }}>No applications submitted yet.</p>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #cbd5e1", fontSize: "12.5px" }}>
                  <thead>
                    <tr style={{ backgroundColor: "#e9eef4", textAlign: "left" }}>
                      <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Ref No.</th>
                      <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Applicant</th>
                      <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Passport</th>
                      <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Subclass / Details</th>
                      <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Status</th>
                      <th style={{ padding: "8px", border: "1px solid #cbd5e1" }}>Admin Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((rec) => (
                      <tr key={rec.id}>
                        <td style={{ padding: "8px", border: "1px solid #cbd5e1", fontWeight: "bold" }}>{rec.trn_number}</td>
                        <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{rec.applicant_name}</td>
                        <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{rec.passport_number}</td>
                        <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{rec.visa_subclass}</td>
                        <td style={{ padding: "8px", border: "1px solid #cbd5e1", fontWeight: "bold" }}>{rec.status}</td>
                        <td style={{ padding: "8px", border: "1px solid #cbd5e1" }}>{rec.admin_note || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}