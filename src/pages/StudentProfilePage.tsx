import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, ShieldAlert, UserCheck } from 'lucide-react';
import { useMoveLoop } from '../context/MoveLoopContext';
import {
  AccommodationType,
  NavPage,
  UserRolePreference,
} from '../types/moveloop';
import { isValidUniversityEmail } from '../utils/economics';

interface StudentProfilePageProps {
  onNavigate: (page: NavPage) => void;
}

const ACCOMMODATION_OPTIONS: AccommodationType[] = [
  'PG / Shared Flat (Selaqui)',
  'University Hostel',
  'Rented Studio / 1BHK',
  'Day Scholar',
];

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduating'];

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({ onNavigate }) => {
  const { state, activeStudent, setActiveStudent, registerStudent } = useMoveLoop();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [enrollmentNumber, setEnrollmentNumber] = useState('');
  const [programme, setProgramme] = useState('MBA (Entrepreneurship & Innovation)');
  const [academicYear, setAcademicYear] = useState('1st Year');
  const [accommodationType, setAccommodationType] = useState<AccommodationType>(
    'PG / Shared Flat (Selaqui)',
  );
  const [preference, setPreference] = useState<UserRolePreference>('Both');
  const [formMsg, setFormMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg(null);

    if (!fullName.trim() || !email.trim() || !enrollmentNumber.trim() || !programme.trim()) {
      setFormMsg({ ok: false, text: 'All student registration fields are required.' });
      return;
    }

    if (!isValidUniversityEmail(email)) {
      setFormMsg({
        ok: false,
        text: 'Please enter a valid university email format (e.g., name@dbsglobaluniversity.ac.in or .edu / .ac.in domain).',
      });
      return;
    }

    const res = registerStudent({
      fullName,
      email,
      enrollmentNumber,
      programme,
      academicYear,
      accommodationType,
      preference,
    });

    setFormMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      setFullName('');
      setEmail('');
      setEnrollmentNumber('');
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl space-y-2">
        <p className="text-xs font-semibold text-[#164B3E]">
          DBS Global University Cohort · Selaqui Campus Verification Prototype
        </p>
        <h1 className="font-display text-3xl font-bold text-[#122620]">
          Student Registration &amp; Profile
        </h1>
        <p className="text-sm text-[#3B5249] leading-relaxed">
          Register a new student profile (starts as <strong>Pending Verification</strong>) or switch
          between demonstration profiles to test campus verification rules across MoveLoop.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Active Profile + Demo Profile Switcher */}
        <div className="lg:col-span-5 space-y-6">
          {activeStudent ? (
            <div className="bg-white border border-[#164B3E]/15 rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#5F746B]">Currently Active Demo Profile</p>
                  <h2 className="font-display text-xl font-bold text-[#122620] mt-0.5">
                    {activeStudent.fullName}
                  </h2>
                  <p className="font-mono text-xs text-[#3B5249] mt-0.5">
                    {activeStudent.enrollmentNumber} · {activeStudent.programme}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold shrink-0 ${
                    activeStudent.verificationStatus === 'Approved'
                      ? 'bg-[#DCE9DF] text-[#164B3E]'
                      : activeStudent.verificationStatus === 'Pending'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {activeStudent.verificationStatus === 'Approved' ? (
                    <UserCheck className="w-3.5 h-3.5" />
                  ) : activeStudent.verificationStatus === 'Pending' ? (
                    <Clock className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  )}
                  {activeStudent.verificationStatus}
                </span>
              </div>

              <div className="text-xs text-[#3B5249] space-y-1.5 pt-2 border-t border-[#164B3E]/10">
                <p>Email: {activeStudent.email}</p>
                <p>
                  Year &amp; Housing: {activeStudent.academicYear} · {activeStudent.accommodationType}
                </p>
                <p>Marketplace Preference: {activeStudent.preference}</p>
              </div>

              {activeStudent.verificationStatus !== 'Approved' ? (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
                  <p>
                    Because this profile is <strong>{activeStudent.verificationStatus}</strong>,
                    publishing listings and reserving items are currently blocked.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="px-3 py-1.5 rounded-lg bg-[#164B3E] text-white font-semibold hover:bg-[#0F372D] cursor-pointer"
                  >
                    Approve / Review in Founder Dashboard
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('marketplace')}
                    className="px-3.5 py-2 rounded-lg bg-[#164B3E] text-white text-xs font-semibold hover:bg-[#0F372D] cursor-pointer"
                  >
                    Reserve Items
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('sell')}
                    className="px-3.5 py-2 rounded-lg border border-[#164B3E]/20 text-[#164B3E] text-xs font-semibold hover:bg-[#DCE9DF]/40 cursor-pointer"
                  >
                    Publish Listing
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {/* Switch Demo Profile List */}
          <div className="bg-white border border-[#164B3E]/12 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#122620]">
                Switch Demonstration Student Profile
              </h3>
              <p className="text-xs text-[#5F746B] mt-0.5">
                Test Buyer, Seller, Pending, and Rejected access rules across the prototype.
              </p>
            </div>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {state.students.map((stu) => {
                const isSelected = stu.id === activeStudent?.id;
                return (
                  <button
                    key={stu.id}
                    type="button"
                    onClick={() => setActiveStudent(stu.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#DCE9DF]/60 border-[#164B3E]'
                        : 'bg-[#F6F7F1]/60 border-[#164B3E]/10 hover:border-[#164B3E]/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#122620] truncate">
                        {stu.fullName}
                      </p>
                      <p className="text-xs text-[#5F746B] truncate">
                        {stu.enrollmentNumber} · {stu.preference}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        stu.verificationStatus === 'Approved'
                          ? 'text-[#164B3E]'
                          : stu.verificationStatus === 'Pending'
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {stu.verificationStatus}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* New Student Registration Form */}
        <form
          onSubmit={handleRegister}
          className="lg:col-span-7 bg-white border border-[#164B3E]/12 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#122620]">
              Register New Campus Profile
            </h2>
            <p className="text-xs text-[#5F746B] mt-1">
              New registrations begin in <strong>Pending</strong> status until manually reviewed by
              the Founder in the Founder Dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#122620] mb-1">
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Nautiyal"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-enroll" className="block text-sm font-medium text-[#122620] mb-1">
                Enrollment Number *
              </label>
              <input
                id="reg-enroll"
                type="text"
                required
                value={enrollmentNumber}
                onChange={(e) => setEnrollmentNumber(e.target.value)}
                placeholder="e.g., 0251MBA095"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm font-mono uppercase"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#122620] mb-1">
                University Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya.nautiyal@dbsglobaluniversity.ac.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm"
              />
              <p className="text-[11px] text-[#5F746B] mt-1">
                Note: Email-format validation checks domain syntax only and does not constitute
                automated university identity verification.
              </p>
            </div>

            <div>
              <label htmlFor="reg-prog" className="block text-sm font-medium text-[#122620] mb-1">
                Course or Programme *
              </label>
              <input
                id="reg-prog"
                type="text"
                required
                value={programme}
                onChange={(e) => setProgramme(e.target.value)}
                placeholder="MBA / BBA / B.Tech"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-year" className="block text-sm font-medium text-[#122620] mb-1">
                Academic Year *
              </label>
              <select
                id="reg-year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm bg-white"
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-accom" className="block text-sm font-medium text-[#122620] mb-1">
                Accommodation Type *
              </label>
              <select
                id="reg-accom"
                value={accommodationType}
                onChange={(e) => setAccommodationType(e.target.value as AccommodationType)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#164B3E]/20 text-sm bg-white"
              >
                {ACCOMMODATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#122620] mb-1">
                Buyer or Seller Preference *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Buyer', 'Seller', 'Both'] as UserRolePreference[]).map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => setPreference(pref)}
                    className={`py-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      preference === pref
                        ? 'bg-[#164B3E] text-white border-[#164B3E]'
                        : 'bg-white text-[#3B5249] border-[#164B3E]/20'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {formMsg ? (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                formMsg.ok
                  ? 'bg-[#DCE9DF]/60 border-[#164B3E]/25 text-[#164B3E]'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {formMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{formMsg.text}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#164B3E] text-white text-sm font-semibold hover:bg-[#0F372D] transition-colors cursor-pointer"
            >
              Submit Registration (Pending Verification)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="text-xs font-semibold text-[#164B3E] hover:underline cursor-pointer"
            >
              Go to Founder Verification Panel →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
