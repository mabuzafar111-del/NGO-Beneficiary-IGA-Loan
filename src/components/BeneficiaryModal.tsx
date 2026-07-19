import React, { useState, useRef, useEffect } from "react";
import { X, Camera, RefreshCw, Upload, Trash2 } from "lucide-react";
import { Beneficiary, Settings } from "../types";

interface BeneficiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (beneficiary: Omit<Beneficiary, "id" | "qrCode" | "barcode">) => void;
  onDelete?: (id: string) => void;
  beneficiary?: Beneficiary;
  settings: Settings;
  lang: "bn" | "en";
}

export const BeneficiaryModal: React.FC<BeneficiaryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  beneficiary,
  settings,
  lang
}) => {
  const isBn = lang === "bn";
  const [name, setName] = useState("");
  const [fatherHusbandName, setFatherHusbandName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Female");
  const [dob, setDob] = useState("");
  const [nid, setNid] = useState("");
  const [birthCertificate, setBirthCertificate] = useState("");
  const [mobile, setMobile] = useState("");
  const [altMobile, setAltMobile] = useState("");
  const [photo, setPhoto] = useState("");
  const [village, setVillage] = useState("");
  const [union, setUnion] = useState("");
  const [upazila, setUpazila] = useState("");
  const [district, setDistrict] = useState("");
  const [occupation, setOccupation] = useState("");
  const [education, setEducation] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("Married");
  const [familyMembers, setFamilyMembers] = useState(4);
  const [monthlyIncome, setMonthlyIncome] = useState(10000);
  const [joiningDate, setJoiningDate] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [remarks, setRemarks] = useState("");

  // Camera capture states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (beneficiary) {
      setName(beneficiary.name);
      setFatherHusbandName(beneficiary.fatherHusbandName);
      setMotherName(beneficiary.motherName);
      setGender(beneficiary.gender);
      setDob(beneficiary.dob);
      setNid(beneficiary.nid);
      setBirthCertificate(beneficiary.birthCertificate);
      setMobile(beneficiary.mobile);
      setAltMobile(beneficiary.altMobile);
      setPhoto(beneficiary.photo || "");
      setVillage(beneficiary.village);
      setUnion(beneficiary.union);
      setUpazila(beneficiary.upazila);
      setDistrict(beneficiary.district);
      setOccupation(beneficiary.occupation);
      setEducation(beneficiary.education);
      setMaritalStatus(beneficiary.maritalStatus);
      setFamilyMembers(beneficiary.familyMembers);
      setMonthlyIncome(beneficiary.monthlyIncome);
      setJoiningDate(beneficiary.joiningDate);
      setStatus(beneficiary.status);
      setRemarks(beneficiary.remarks || "");
    } else {
      // Clear for addition
      setName("");
      setFatherHusbandName("");
      setMotherName("");
      setGender("Female");
      setDob("");
      setNid("");
      setBirthCertificate("");
      setMobile("");
      setAltMobile("");
      setPhoto("");
      setVillage("");
      setUnion("");
      setUpazila("");
      setDistrict("");
      setOccupation("");
      setEducation("");
      setMaritalStatus("Married");
      setFamilyMembers(4);
      setMonthlyIncome(10000);
      setJoiningDate(new Date().toISOString().split("T")[0]);
      setStatus("active");
      setRemarks("");
    }
  }, [beneficiary, isOpen]);

  // Clean up camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        isBn 
          ? "ব্রাউজার বা সিকিউরিটি সীমাবদ্ধতার কারণে ক্যামেরা এক্সেস পাওয়া যায়নি। অনুগ্রহ করে অ্যাপটি নতুন ট্যাবে ওপেন করুন অথবা 'ফাইল আপলোড' অপশনটি ব্যবহার করুন।" 
          : "Webcam access is restricted by the browser/iframe. Please open the app in a new tab, or use the 'Upload File' option."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: "user" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Camera access failed", err);
      let errMsg = isBn ? "ক্যামেরা এক্সেস করা সম্ভব হয়নি।" : "Unable to access webcam.";
      
      const errName = err.name || "";
      const errMessage = err.message || "";
      
      if (
        errName === "NotAllowedError" || 
        errName === "PermissionDeniedError" || 
        errMessage.toLowerCase().includes("dismissed") || 
        errMessage.toLowerCase().includes("denied") ||
        errMessage.toLowerCase().includes("permission")
      ) {
        errMsg = isBn
          ? "ক্যামেরা ব্যবহারের অনুমতি বাতিল করা হয়েছে বা রিজেক্ট করা হয়েছে। অনুগ্রহ করে ব্রাউজার ইউআরএল বারের ক্যামেরা আইকনে ক্লিক করে অনুমতি প্রদান করুন অথবা অ্যাপটি নতুন ট্যাবে ওপেন করে ট্রাই করুন।"
          : "Camera permission was denied or dismissed. Please click the camera icon in your browser's address/URL bar to grant access, or open the app in a new tab.";
      } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        errMsg = isBn
          ? "আপনার ডিভাইসে কোনো উপযুক্ত ক্যামেরা খুঁজে পাওয়া যায়নি।"
          : "No suitable camera hardware was detected on this device.";
      } else {
        errMsg = isBn
          ? `ক্যামেরা ত্রুটি: ${errMessage || "অজানা সমস্যা।"} অনুগ্রহ করে 'ফাইল আপলোড' ব্যবহার করুন।`
          : `Camera error: ${errMessage || "Unknown issue."} Please use 'Upload File' instead.`;
      }
      
      setCameraError(errMsg);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 320, 240);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setPhoto(dataUrl);
      }
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !mobile || !village || !district) {
      alert(isBn ? "অনুগ্রহ করে সব আবশ্যকীয় ঘর পূরণ করুন।" : "Please fill in all required fields.");
      return;
    }

    onSave({
      name,
      fatherHusbandName,
      motherName,
      gender,
      dob,
      nid,
      birthCertificate,
      mobile,
      altMobile,
      photo,
      village,
      union,
      upazila,
      district,
      occupation,
      education,
      maritalStatus,
      familyMembers: Number(familyMembers),
      monthlyIncome: Number(monthlyIncome),
      joiningDate,
      status,
      remarks
    });

    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-border-cream dark:border-dark-border">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border-cream dark:border-dark-border bg-primary-cream/20 dark:bg-dark-bg/50">
          <h2 className="text-lg font-bold text-sage-accent dark:text-dark-text font-sans">
            {beneficiary 
              ? (isBn ? `সম্পাদনা: ${beneficiary.id}` : `Edit Beneficiary: ${beneficiary.id}`)
              : (isBn ? "নতুন সুবিধাভোগী যোগ করুন" : "Register New Beneficiary")
            }
          </h2>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg text-primary-text/40 hover:bg-primary-cream/40 dark:hover:bg-dark-bg/50 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Column: Photo upload & Web camera */}
            <div className="flex flex-col items-center space-y-4 bg-primary-cream/25 dark:bg-dark-bg/40 p-4 rounded-xl border border-border-cream/80 dark:border-dark-border/80">
              <label className="text-xs font-bold uppercase text-accent-clay">
                {isBn ? "সদস্যের ছবি" : "Member Photograph"}
              </label>

              {/* Display Area */}
              <div className="relative w-40 h-48 border-2 border-dashed border-border-cream dark:border-dark-border rounded-xl overflow-hidden bg-white dark:bg-dark-bg flex items-center justify-center">
                {isCameraActive ? (
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                  />
                ) : photo ? (
                  <img
                    src={photo}
                    alt="Captured"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-center p-3 text-primary-text/30 dark:text-dark-text/30">
                    <Camera size={36} className="mx-auto mb-2 opacity-50 text-accent-clay" />
                    <span className="text-[10px] block font-bold">320 x 240px</span>
                  </div>
                )}
              </div>

              {/* Camera Actions */}
              <div className="w-full flex flex-col gap-2">
                {isCameraActive ? (
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="w-full py-1.5 px-3 bg-sage-accent hover:bg-sage-accent/90 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <Camera size={14} />
                    {isBn ? "ছবি ক্যাপচার" : "Capture Snaps"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="w-full py-1.5 px-3 bg-sage-accent hover:bg-sage-accent/90 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                  >
                    <Camera size={14} />
                    {isBn ? "ক্যামেরা চালু করুন" : "Live Camera Snaps"}
                  </button>
                )}

                {isCameraActive && (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="w-full py-1 text-primary-text/60 hover:text-primary-text dark:text-dark-text/60 dark:hover:text-dark-text text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isBn ? "ক্যামেরা বন্ধ করুন" : "Cancel Camera"}
                  </button>
                )}

                {cameraError && (
                  <p className="text-[10px] text-accent-clay text-center font-bold mt-1">{cameraError}</p>
                )}

                {/* File Upload Alternative */}
                <div className="relative border border-border-cream dark:border-dark-border hover:bg-primary-cream/30 dark:hover:bg-dark-bg/50 transition-colors py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer mt-2">
                  <Upload size={14} className="text-accent-clay" />
                  <span className="text-xs font-bold text-primary-text dark:text-dark-text">
                    {isBn ? "ফাইল আপলোড" : "Upload File"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right Form Inputs (Grid) */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
              
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "সুবিধাভোগীর নাম *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isBn ? "উদা: রহিমা বেগম" : "e.g. Rahima Begum"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Mobile */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "মোবাইল নম্বর *" : "Mobile Number *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 017XXXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Father/Husband Name */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "পিতা বা স্বামীর নাম" : "Father / Husband Name"}
                </label>
                <input
                  type="text"
                  value={fatherHusbandName}
                  onChange={(e) => setFatherHusbandName(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Mother Name */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "মাতার নাম" : "Mother Name"}
                </label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Gender */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "লিঙ্গ" : "Gender"}
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
                >
                  <option value="Female">{isBn ? "নারী (Female)" : "Female"}</option>
                  <option value="Male">{isBn ? "পুরুষ (Male)" : "Male"}</option>
                  <option value="Other">{isBn ? "অন্যান্য (Other)" : "Other"}</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "জন্ম তারিখ" : "Date of Birth"}
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* National ID */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "জাতীয় পরিচয়পত্র নম্বর (NID)" : "National ID (NID)"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. 19852691512345678"
                  value={nid}
                  onChange={(e) => setNid(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Birth Certificate */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "জন্ম নিবন্ধন নম্বর" : "Birth Certificate No."}
                </label>
                <input
                  type="text"
                  value={birthCertificate}
                  onChange={(e) => setBirthCertificate(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Village */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "গ্রাম / পাড়া *" : "Village / Para *"}
                </label>
                <input
                  type="text"
                  required
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Union */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "ইউনিয়ন / ওয়ার্ড" : "Union / Ward"}
                </label>
                <input
                  type="text"
                  value={union}
                  onChange={(e) => setUnion(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Upazila */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "উপজেলা" : "Upazila"}
                </label>
                <input
                  type="text"
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* District */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "জেলা *" : "District *"}
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Alternative Mobile */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "বিকল্প মোবাইল নম্বর" : "Alternative Mobile"}
                </label>
                <input
                  type="text"
                  value={altMobile}
                  onChange={(e) => setAltMobile(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Occupation */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "পেশা" : "Occupation"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tailoring, Farming"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Education */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "শিক্ষাগত যোগ্যতা" : "Education"}
                </label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

              {/* Marital Status */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "বৈবাহিক অবস্থা" : "Marital Status"}
                </label>
                <select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
                >
                  <option value="Married">{isBn ? "বিবাহিত (Married)" : "Married"}</option>
                  <option value="Unmarried">{isBn ? "অবিবাহিত (Unmarried)" : "Unmarried"}</option>
                  <option value="Widow">{isBn ? "বিধবা (Widow)" : "Widow"}</option>
                  <option value="Divorced">{isBn ? "তালাকপ্রাপ্ত (Divorced)" : "Divorced"}</option>
                </select>
              </div>

              {/* Family Members */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "পরিবারের সদস্য সংখ্যা" : "Family Members Count"}
                </label>
                <input
                  type="number"
                  min="1"
                  value={familyMembers}
                  onChange={(e) => setFamilyMembers(Number(e.target.value))}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Monthly Income */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? `মাসিক গড় আয় (${settings.currency})` : `Monthly Income (${settings.currency})`}
                </label>
                <input
                  type="number"
                  min="0"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Joining Date */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "যোগদানের তারিখ" : "NGO Joining Date"}
                </label>
                <input
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
                />
              </div>

              {/* Status */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "সদস্যপদ অবস্থা" : "Membership Status"}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
                >
                  <option value="active">{isBn ? "সক্রিয় (Active)" : "Active"}</option>
                  <option value="inactive">{isBn ? "নিষ্ক্রিয় (Inactive)" : "Inactive"}</option>
                </select>
              </div>

              {/* Remarks */}
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="font-bold text-accent-clay">
                  {isBn ? "অতিরিক্ত মন্তব্য" : "Remarks / Observations"}
                </label>
                <textarea
                  rows={2}
                  placeholder={isBn ? "মন্তব্য লিখুন..." : "Enter short notes about member's credit worthiness..."}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
                />
              </div>

            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end items-center gap-3 pt-4 border-t border-border-cream dark:border-dark-border">
            {beneficiary && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(beneficiary.id);
                  onClose();
                }}
                className="mr-auto px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                {isBn ? "মুছে ফেলুন" : "Delete Member"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-4 py-2 text-primary-text/60 hover:bg-primary-cream/40 dark:text-dark-text/60 dark:hover:bg-dark-bg/60 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-sage-accent hover:bg-sage-accent/90 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              {isBn ? "সংরক্ষণ করুন" : "Save Beneficiary"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
