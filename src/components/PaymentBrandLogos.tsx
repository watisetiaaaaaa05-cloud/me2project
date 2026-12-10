import React from 'react';
import { PaymentMethodId } from '../types/invitation';

export interface IndonesianPaymentMethod {
  id: PaymentMethodId;
  label: string;
  labelEn?: string;
  shortName: string;
  channelType: 'qris' | 'bank' | 'ewallet' | 'retail' | 'card' | 'paypal';
  accountLabel: string;
  accountLabelEn?: string;
  accountNumber: string;
  accountHolder: string;
  helperText: string;
  helperTextEn?: string;
  isInternational?: boolean;
  Logo: React.FC;
}

/* Baris 1: BCA, QRIS, BRIVA (BRI Virtual Account), Alfamart */
export const BankBcaLogo: React.FC = () => (
  <svg
    viewBox="0 0 128 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="Bank BCA"
  >
    <g transform="translate(8, 9)">
      <circle
        cx="13"
        cy="13"
        r="11.5"
        fill="none"
        stroke="#00529C"
        strokeWidth="1.8"
      />
      <path
        d="M13 3.5c-5.2 0-9.5 4.3-9.5 9.5s4.3 9.5 9.5 9.5c2.2 0 4.2-.7 5.8-1.9-2.9-.3-5.3-2.3-5.9-5.2 2.2 1.2 4.9 1.1 7-.4.4-1.1.5-2.3.4-3.5-2.1 1.6-5.2 1.8-7.5.4.6-2.9 3.1-5 6.1-5.3-1.6-2-3.6-3.1-5.9-3.1z"
        fill="#00529C"
      />
    </g>
    <text
      x="39"
      y="30"
      fill="#00529C"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="22"
      fontStyle="italic"
      letterSpacing="-0.7"
    >
      BCA
    </text>
  </svg>
);

export const QrisLogo: React.FC = () => (
  <svg
    viewBox="0 0 132 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="QRIS"
  >
    <path d="M12 10h12v3H15v9h-3V10z" fill="#008CEE" />
    <path d="M120 34h-12v-3h9v-9h3v12z" fill="#008CEE" />
    <text
      x="66"
      y="30.5"
      textAnchor="middle"
      fill="#008CEE"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="23"
      letterSpacing="1.6"
    >
      QRIS
    </text>
    <rect x="24" y="34" width="84" height="2" rx="1" fill="#008CEE" opacity="0.35" />
  </svg>
);

export const BrivaLogo: React.FC = () => (
  <svg
    viewBox="0 0 132 46"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="BRIVA BRI Virtual Account"
  >
    <text
      x="66"
      y="24"
      textAnchor="middle"
      fill="#00529C"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="20"
      letterSpacing="0.4"
    >
      BRIVA
    </text>
    <text
      x="29"
      y="35"
      textAnchor="middle"
      fill="#F37021"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="9.2"
    >
      BRI
    </text>
    <text
      x="75"
      y="35"
      textAnchor="middle"
      fill="#00529C"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize="9"
    >
      Virtual Account
    </text>
  </svg>
);

export const AlfamartLogo: React.FC = () => (
  <svg
    viewBox="0 0 132 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="Alfamart"
  >
    <text
      x="18"
      y="27"
      fill="#005AA8"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="19"
      fontStyle="italic"
      letterSpacing="-0.7"
    >
      Alfa
    </text>
    <text
      x="65"
      y="27"
      fill="#E31E24"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="19"
      fontStyle="italic"
      letterSpacing="-0.7"
    >
      mart
    </text>
    <rect x="17" y="30" width="98" height="3.2" fill="#E31E24" />
    <rect x="17" y="34.5" width="98" height="1.8" fill="#FFB81C" />
  </svg>
);

/* Baris 2: OVO, Mandiri (gelombang pita kuning-biru di atas), DANA, BNC (bank neo commerce) */
export const OvoLogo: React.FC = () => (
  <svg
    viewBox="0 0 120 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="OVO"
  >
    <text
      x="60"
      y="31"
      textAnchor="middle"
      fill="#4C2A86"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize="26"
      letterSpacing="1.2"
    >
      OVO
    </text>
  </svg>
);

export const BankMandiriLogo: React.FC = () => (
  <svg
    viewBox="0 0 136 48"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="Bank Mandiri"
  >
    {/* Yellow & Blue Dual Ribbon Wave above 'mandiri' */}
    <path
      d="M58 11c9-4.6 17-4.6 24.5 0 7 4.4 14 4.4 23 0 6-3 12-3 17.5-0.4-6.5 4.2-13.8 5.2-21 2.4-7.2-2.7-13.8-2.7-21 0-7.5 2.9-14.5 2.1-23-2z"
      fill="#FFB81C"
    />
    <path
      d="M72 15.8c7.8-3 15.2-2.8 22 0.8 6.5 3.3 13 3.4 20.5 0.5-5.5 3.4-12.2 4-19 1.6-7.2-2.6-14.6-2.7-23.5-2.9z"
      fill="#0088CE"
    />
    <text
      x="14"
      y="36"
      fill="#003D79"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="22"
      letterSpacing="-0.7"
    >
      mandiri
    </text>
  </svg>
);

export const DanaLogo: React.FC = () => (
  <svg
    viewBox="0 0 132 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="DANA"
  >
    <circle cx="26" cy="22" r="12" fill="#118EEA" />
    <path
      d="M19 20.5c2.5-1.5 5-1.5 7.5 0 2.5 1.5 4.8 1.5 7 0v4.8c-2.2 1.5-4.5 1.5-7 0-2.5-1.5-5-1.5-7.5 0v-4.8z"
      fill="#FFFFFF"
    />
    <text
      x="45"
      y="29"
      fill="#118EEA"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="20"
      letterSpacing="0.8"
    >
      DANA
    </text>
  </svg>
);

export const BncLogo: React.FC = () => (
  <svg
    viewBox="0 0 132 50"
    className="h-8 w-auto max-w-full"
    role="img"
    aria-label="BNC bank neo commerce"
  >
    <text
      x="34"
      y="29"
      fill="#111827"
      fontFamily="Georgia, Times New Roman, serif"
      fontWeight="700"
      fontSize="24"
    >
      B
    </text>
    <text
      x="76"
      y="29"
      fill="#111827"
      fontFamily="Georgia, Times New Roman, serif"
      fontWeight="700"
      fontSize="24"
    >
      C
    </text>
    <path d="M51 11h7l17 18h-7L51 11z" fill="#F5B800" />
    <line x1="51" y1="11" x2="51" y2="29" stroke="#111827" strokeWidth="1.6" />
    <line x1="75" y1="11" x2="75" y2="29" stroke="#111827" strokeWidth="1.6" />
    <text
      x="66"
      y="42"
      textAnchor="middle"
      fill="#111827"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="500"
      fontSize="8.8"
      letterSpacing="0.1"
    >
      bank neo commerce
    </text>
  </svg>
);

export const BriBankLogo: React.FC = () => (
  <svg
    viewBox="0 0 156 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="Bank BRI"
  >
    <rect x="8" y="8" width="28" height="28" rx="6" fill="#00529C" />
    <path
      d="M15.5 14.5h8.2c2.5 0 4 1.2 4 3.1 0 1.3-.8 2.3-2.1 2.7 1.6.4 2.5 1.5 2.5 3.1 0 2.3-1.7 3.7-4.4 3.7h-8.2V14.5zm3.3 2.5v2.6h4c1.1 0 1.7-.5 1.7-1.3 0-.8-.6-1.3-1.7-1.3h-4zm0 5v2.8h4.2c1.2 0 1.9-.5 1.9-1.4 0-.9-.7-1.4-1.9-1.4h-4.2z"
      fill="#FFFFFF"
    />
    <rect x="8" y="33" width="28" height="3" rx="1.5" fill="#F37021" />
    <text
      x="44"
      y="20"
      fill="#00529C"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize="9"
      letterSpacing="1.2"
    >
      BANK
    </text>
    <text
      x="44"
      y="35"
      fill="#00529C"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="19"
      letterSpacing="0.8"
    >
      BRI
    </text>
  </svg>
);

export const SeaBankLogo: React.FC = () => (
  <svg
    viewBox="0 0 156 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="SeaBank"
  >
    <rect x="8" y="8" width="28" height="28" rx="8" fill="#EE4D2D" />
    <path
      d="M14 20.5c2.3-2 4.6-2 6.8 0 2.1 2 4.5 2 6.8 0"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M14 26c2.3-1.7 4.6-1.7 6.8 0 2.1 1.7 4.5 1.7 6.8 0"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.3"
      strokeLinecap="round"
      opacity="0.92"
    />
    <text
      x="44"
      y="28.5"
      fill="#EE4D2D"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="19.5"
      letterSpacing="-0.4"
    >
      Sea<tspan fill="#F96302">Bank</tspan>
    </text>
  </svg>
);

export const BluBankLogo: React.FC = () => (
  <svg
    viewBox="0 0 156 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="blu by BCA Digital"
  >
    <rect x="8" y="8" width="40" height="28" rx="9" fill="#00AED6" />
    <text
      x="28"
      y="28"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="16"
      letterSpacing="-0.4"
    >
      blu
    </text>
    <text
      x="56"
      y="20.5"
      fill="#0F172A"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize="10"
      letterSpacing="0.2"
    >
      by BCA
    </text>
    <text
      x="56"
      y="32"
      fill="#0086B3"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="10.5"
      letterSpacing="0.2"
    >
      Digital
    </text>
  </svg>
);

export const GoPayLogo: React.FC = () => (
  <svg
    viewBox="0 0 150 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="GoPay"
  >
    <circle cx="24" cy="22" r="12.5" fill="#00AED6" />
    <circle cx="24" cy="22" r="7.4" fill="#FFFFFF" />
    <circle cx="24" cy="22" r="3.6" fill="#00AED6" />
    <text
      x="43"
      y="29"
      fill="#0086B3"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="21.5"
      letterSpacing="-0.5"
    >
      gopay
    </text>
  </svg>
);

export const VisaMastercardLogo: React.FC = () => (
  <svg
    viewBox="0 0 144 46"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="International Card Visa Mastercard"
  >
    <text
      x="12"
      y="28"
      fill="#1A1F71"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="18"
      fontStyle="italic"
      letterSpacing="-0.5"
    >
      VISA
    </text>
    <path d="M12 14h6l-1.6 3.2z" fill="#F7B600" />
    <circle cx="94" cy="22" r="10.5" fill="#EB001B" />
    <circle cx="107" cy="22" r="10.5" fill="#F79E1B" opacity="0.92" />
    <text
      x="100.5"
      y="40"
      textAnchor="middle"
      fill="#111827"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="700"
      fontSize="7"
    >
      USD Card
    </text>
  </svg>
);

export const PaypalLogo: React.FC = () => (
  <svg
    viewBox="0 0 132 44"
    className="h-7 w-auto max-w-full"
    role="img"
    aria-label="PayPal USD"
  >
    <path
      d="M22 10h9.2c4.4 0 6.8 2.1 6.1 6.1-.8 4.4-4 6.6-8.4 6.6h-2.5l-1.4 8.3h-4.7L22 10z"
      fill="#003087"
    />
    <path
      d="M27.2 14.5h6.5c3.5 0 5.4 1.7 4.8 4.9-.6 3.5-3.2 5.3-6.8 5.3h-2l-1.1 6.8h-3.8l2.4-17z"
      fill="#0079C1"
      opacity="0.88"
    />
    <text
      x="48"
      y="28"
      fill="#003087"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="17"
      fontStyle="italic"
    >
      Pay
    </text>
    <text
      x="82"
      y="28"
      fill="#0079C1"
      fontFamily="Arial Black, Arial, Helvetica, sans-serif"
      fontWeight="900"
      fontSize="17"
      fontStyle="italic"
    >
      Pal
    </text>
  </svg>
);

export const QrisCodeGraphic: React.FC<{ amountLabel?: string }> = ({
  amountLabel = 'Rp 25.999 · me2project',
}) => {
  const pattern = [
    '1111101011111',
    '1000100110001',
    '1010101010101',
    '1000101110001',
    '1111101011111',
    '0000001100000',
    '1011011011010',
    '0100100100101',
    '1111101010110',
    '1000100111001',
    '1010101100101',
    '1000101001010',
    '1111101011011',
  ];

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-[#D1D5DB] bg-white p-3 shadow-xs">
      <QrisLogo />
      <svg
        viewBox="0 0 130 130"
        className="mt-2 h-28 w-28"
        role="img"
        aria-label={`Kode QRIS Pembayaran ${amountLabel}`}
      >
        <rect width="130" height="130" fill="#FFFFFF" />
        {pattern.map((row, rIdx) =>
          row.split('').map((cell, cIdx) =>
            cell === '1' ? (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx * 10}
                y={rIdx * 10}
                width="9.4"
                height="9.4"
                rx="1.2"
                fill="#111827"
              />
            ) : null
          )
        )}
      </svg>
      <span className="mt-1.5 text-[11px] font-semibold text-[#111827] tabular-nums">
        {amountLabel}
      </span>
    </div>
  );
};

export const INDONESIAN_PAYMENT_METHODS: IndonesianPaymentMethod[] = [
  /* Baris 1: BCA, QRIS, BRIVA, Alfamart */
  {
    id: 'bca',
    label: 'BCA Virtual Account / Transfer BCA',
    labelEn: 'BCA Virtual Account / Bank Transfer',
    shortName: 'BCA',
    channelType: 'bank',
    accountLabel: 'No. Virtual Account BCA',
    accountLabelEn: 'BCA Virtual Account No.',
    accountNumber: '390105480912340',
    accountHolder: 'me2project Studio',
    helperText:
      'Bayar melalui myBCA, BCA mobile, atau ATM BCA sesuai nominal tagihan.',
    helperTextEn:
      'Pay via myBCA, BCA mobile, or BCA ATM matching your invoice total.',
    Logo: BankBcaLogo,
  },
  {
    id: 'qris',
    label: 'QRIS (Semua E-Wallet & Mobile Banking)',
    labelEn: 'QRIS (All Indonesian E-Wallets & Banking Apps)',
    shortName: 'QRIS',
    channelType: 'qris',
    accountLabel: 'ID Merchant QRIS',
    accountLabelEn: 'QRIS Merchant ID',
    accountNumber: 'ID1029485719204',
    accountHolder: 'me2project Digital Indonesia',
    helperText:
      'Scan QRIS di samping lewat GoPay, OVO, DANA, ShopeePay, atau aplikasi mobile banking apa saja.',
    helperTextEn:
      'Scan this QRIS code using GoPay, OVO, DANA, ShopeePay, or any QRIS-enabled mobile banking app.',
    Logo: QrisLogo,
  },
  {
    id: 'briva',
    label: 'BRIVA (BRI Virtual Account)',
    labelEn: 'BRIVA (BRI Virtual Account)',
    shortName: 'BRIVA',
    channelType: 'bank',
    accountLabel: 'Nomor BRIVA',
    accountLabelEn: 'BRIVA Number',
    accountNumber: '8881003410104829',
    accountHolder: 'me2project Studio',
    helperText:
      'Masukkan nomor BRIVA di aplikasi BRImo, Internet Banking BRI, atau ATM BRI.',
    helperTextEn:
      'Enter the BRIVA number in BRImo, BRI Internet Banking, or any BRI ATM.',
    Logo: BrivaLogo,
  },
  {
    id: 'alfamart',
    label: 'Alfamart (Gerai Ritel)',
    labelEn: 'Alfamart (Retail Counter)',
    shortName: 'Alfamart',
    channelType: 'retail',
    accountLabel: 'Kode Pembayaran Alfamart',
    accountLabelEn: 'Alfamart Payment Code',
    accountNumber: 'M2P884920145',
    accountHolder: 'me2project Digital Indonesia',
    helperText:
      'Tunjukkan kode pembayaran di atas kepada kasir Alfamart terdekat untuk menyelesaikan tagihan.',
    helperTextEn:
      'Show the payment code above to any Alfamart cashier to complete your order.',
    Logo: AlfamartLogo,
  },
  /* Baris 2: OVO, Mandiri, DANA, BNC */
  {
    id: 'ovo',
    label: 'OVO',
    labelEn: 'OVO E-Wallet',
    shortName: 'OVO',
    channelType: 'ewallet',
    accountLabel: 'ID Pembayaran OVO',
    accountLabelEn: 'OVO Payment ID',
    accountNumber: '882001029485',
    accountHolder: 'me2project Digital Indonesia',
    helperText:
      'Buka aplikasi OVO untuk menyetujui notifikasi tagihan menggunakan OVO Cash.',
    helperTextEn:
      'Open your OVO app to approve the checkout notification using OVO Cash.',
    Logo: OvoLogo,
  },
  {
    id: 'mandiri',
    label: 'Mandiri Virtual Account / Livin',
    labelEn: "Mandiri Virtual Account / Livin'",
    shortName: 'Mandiri',
    channelType: 'bank',
    accountLabel: 'No. Virtual Account Mandiri',
    accountLabelEn: 'Mandiri Virtual Account No.',
    accountNumber: '8808012400091827',
    accountHolder: 'me2project Studio',
    helperText:
      "Bayar lewat menu Multipayment di Livin' by Mandiri atau ATM Mandiri.",
    helperTextEn:
      "Pay via Multipayment in Livin' by Mandiri or any Bank Mandiri ATM.",
    Logo: BankMandiriLogo,
  },
  {
    id: 'dana',
    label: 'DANA',
    labelEn: 'DANA E-Wallet',
    shortName: 'DANA',
    channelType: 'ewallet',
    accountLabel: 'ID Tagihan DANA',
    accountLabelEn: 'DANA Invoice ID',
    accountNumber: '8528009182734',
    accountHolder: 'me2project Digital Indonesia',
    helperText:
      'Konfirmasi pembayaran melalui saldo DANA atau kartu tersimpan di aplikasi DANA.',
    helperTextEn:
      'Confirm payment using your DANA balance or saved card inside the DANA app.',
    Logo: DanaLogo,
  },
  {
    id: 'bnc',
    label: 'BNC (Bank Neo Commerce)',
    labelEn: 'BNC (Bank Neo Commerce)',
    shortName: 'BNC',
    channelType: 'bank',
    accountLabel: 'No. Virtual Account BNC',
    accountLabelEn: 'BNC Virtual Account No.',
    accountNumber: '88700192837465',
    accountHolder: 'me2project Studio',
    helperText:
      'Bayar langsung melalui aplikasi neobank (Bank Neo Commerce) dengan nomor VA di atas.',
    helperTextEn:
      'Pay directly via the neobank (Bank Neo Commerce) app using the Virtual Account number above.',
    Logo: BncLogo,
  },
];

export const INTERNATIONAL_PAYMENT_METHODS: IndonesianPaymentMethod[] = [
  {
    id: 'intl-card',
    label: 'International Card (Visa / Mastercard)',
    labelEn: 'International Card (Visa / Mastercard)',
    shortName: 'Visa / Mastercard',
    channelType: 'card',
    accountLabel: 'USD Checkout Reference',
    accountLabelEn: 'USD Card Gateway Ref',
    accountNumber: 'M2P-USD-CARD-8421',
    accountHolder: 'me2project Global Studio',
    helperText:
      'Pembayaran kartu kredit/debit internasional (Visa / Mastercard) dalam USD.',
    helperTextEn:
      'Pay securely in USD ($) using any international Visa or Mastercard debit/credit card. Instant confirmation unlocks Public access & downloads.',
    isInternational: true,
    Logo: VisaMastercardLogo,
  },
  {
    id: 'paypal',
    label: 'PayPal (USD)',
    labelEn: 'PayPal (USD)',
    shortName: 'PayPal',
    channelType: 'paypal',
    accountLabel: 'PayPal Merchant ID',
    accountLabelEn: 'PayPal Merchant Email',
    accountNumber: 'undanganbymy@gmail.com',
    accountHolder: 'me2project Global Studio',
    helperText:
      'Selesaikan pembayaran internasional dalam mata uang USD melalui akun PayPal Anda.',
    helperTextEn:
      'Complete your USD ($) checkout seamlessly via PayPal balance or linked card. Public (Active 1 Year) & Download unlock right away.',
    isInternational: true,
    Logo: PaypalLogo,
  },
];

export const CHECKOUT_DESTINATION_METHODS: IndonesianPaymentMethod[] = [
  {
    id: 'bri',
    label: 'Transfer Bank BRI',
    labelEn: 'BRI Bank Transfer',
    shortName: 'BRI',
    channelType: 'bank',
    accountLabel: 'No. Rekening BRI Tujuan',
    accountLabelEn: 'BRI Destination Account',
    accountNumber: '3719 0100 2889 509',
    accountHolder: 'me2project Studio',
    helperText:
      'Transfer nominal tagihan ke rekening BRI tujuan melalui BRImo, Internet Banking, atau ATM BRI, lalu konfirmasi pelunasan.',
    helperTextEn:
      'Transfer the invoice total to our BRI account via BRImo or BRI transfer, then confirm payment.',
    Logo: BriBankLogo,
  },
  {
    id: 'seabank',
    label: 'Transfer SeaBank',
    labelEn: 'SeaBank Transfer',
    shortName: 'SeaBank',
    channelType: 'bank',
    accountLabel: 'No. Rekening SeaBank Tujuan',
    accountLabelEn: 'SeaBank Destination Account',
    accountNumber: '9013 0318 3921',
    accountHolder: 'me2project Studio',
    helperText:
      'Transfer instan bebas biaya ke rekening SeaBank tujuan melalui aplikasi SeaBank atau transfer antarbank.',
    helperTextEn:
      'Transfer the invoice total to our SeaBank account via the SeaBank app or interbank transfer.',
    Logo: SeaBankLogo,
  },
  {
    id: 'blu',
    label: 'blu (BCA Digital)',
    labelEn: 'blu (BCA Digital)',
    shortName: 'blu',
    channelType: 'bank',
    accountLabel: 'No. Rekening blu Tujuan',
    accountLabelEn: 'blu Destination Account',
    accountNumber: '085712263127',
    accountHolder: 'me2project Studio',
    helperText:
      'Transfer langsung ke rekening blu by BCA Digital lewat aplikasi blu, myBCA, BCA mobile, atau BI-FAST.',
    helperTextEn:
      'Transfer directly to our blu by BCA Digital account via blu app, myBCA, or BI-FAST.',
    Logo: BluBankLogo,
  },
  {
    id: 'gopay',
    label: 'GoPay (E-Wallet)',
    labelEn: 'GoPay (E-Wallet)',
    shortName: 'GoPay',
    channelType: 'ewallet',
    accountLabel: 'Nomor Tujuan GoPay',
    accountLabelEn: 'GoPay Destination Number',
    accountNumber: '085815784979',
    accountHolder: 'me2project Digital Indonesia',
    helperText:
      'Kirim pembayaran langsung ke nomor GoPay tujuan melalui aplikasi GoPay atau Gojek, lalu konfirmasi pelunasan.',
    helperTextEn:
      'Send payment directly to our GoPay number via the GoPay or Gojek app, then confirm settlement.',
    Logo: GoPayLogo,
  },
];

export const ALL_PAYMENT_METHODS: IndonesianPaymentMethod[] = [
  ...INTERNATIONAL_PAYMENT_METHODS,
  ...CHECKOUT_DESTINATION_METHODS,
  ...INDONESIAN_PAYMENT_METHODS,
];

export const getCheckoutPaymentMethods = (
  isEn: boolean
): IndonesianPaymentMethod[] =>
  isEn
    ? [...INTERNATIONAL_PAYMENT_METHODS, ...CHECKOUT_DESTINATION_METHODS]
    : CHECKOUT_DESTINATION_METHODS;

export const normalizePaymentMethodId = (raw?: string): PaymentMethodId => {
  if (!raw) return 'bri';
  if (raw === 'bri' || raw === 'blu' || raw === 'gopay' || raw === 'seabank') {
    return raw;
  }
  if (raw === 'intl-card' || raw === 'paypal') return raw;
  if (raw === 'briva') return 'bri';
  return 'bri';
};

export const getPaymentMethodById = (raw?: string): IndonesianPaymentMethod => {
  const normalized = normalizePaymentMethodId(raw);
  return (
    CHECKOUT_DESTINATION_METHODS.find((m) => m.id === normalized) ||
    INTERNATIONAL_PAYMENT_METHODS.find((m) => m.id === normalized) ||
    CHECKOUT_DESTINATION_METHODS[0]
  );
};
