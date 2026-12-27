import { Link } from "react-router-dom"
import { assets } from "../assets/assets"
import { COLLECTIONS } from "../utils/collections"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
    faFacebookF,
    faInstagram,
    faWhatsapp,
    faTiktok,
} from "@fortawesome/free-brands-svg-icons"
import {
    faEnvelope,
    faPhone,
    faMapMarkerAlt,
} from "@fortawesome/free-solid-svg-icons"
import { useState, useEffect } from "react"
import axios from "axios"
import { getBusinessDetails } from "../services/businessService"
import { getOptimizedImageUrl } from "../utils/imageOptimizer"

const backendUrl = import.meta.env.VITE_BACKEND_URL;

const Footer = () => {
    const [businessInfo, setBusinessInfo] = useState({
        company: {
            name: "Natura Bliss",
            description: "Handmade organic skincare crafted from pure, natural ingredients — gentle on your skin and kind to the planet.",
            foundedYear: 2024
        },
        contact: {
            customerSupport: {
                email: "naturabliss@gmail.com",
                phone: "+92-333-3333",

            }
        },
        location: {
            displayAddress: "123 Natural Street, Green Valley, PK",
            googleMapsLink: ""
        },
        socialMedia: {
            facebook: "",
            instagram: "",
            tiktok: "",
            whatsapp: ""
        },
        logos: {
            website: { url: "" }
        }
    })

    // Fetch business details from shared cached service
    useEffect(() => {
        const fetchDetails = async () => {
            const data = await getBusinessDetails(backendUrl);
            if (data) {
                setBusinessInfo(data);
            }
        };

        if (backendUrl) {
            fetchDetails();
        }
    }, [])

    // Social media platforms with their icons and data
    const socialPlatforms = [
        {
            key: 'facebook',
            icon: faFacebookF,
            color: "bg-[#587a3b] hover:bg-[#486530]",
            label: "Facebook",
            baseUrl: "https://facebook.com/"
        },
        {
            key: 'instagram',
            icon: faInstagram,
            color: "bg-[#587a3b] hover:bg-[#486530]",
            label: "Instagram",
            baseUrl: "https://instagram.com/"
        },
        {
            key: 'tiktok',
            icon: faTiktok,
            color: "bg-[#587a3b] hover:bg-[#486530]",
            label: "TikTok",
            baseUrl: "https://tiktok.com/@"
        },
        {
            key: 'whatsapp',
            icon: faWhatsapp,
            color: "bg-[#587a3b] hover:bg-[#486530]",
            label: "WhatsApp",
            baseUrl: "https://wa.me/"
        }
    ]

    // Get current year for copyright
    const currentYear = new Date().getFullYear()
    const copyrightText = `© ${currentYear} ${businessInfo.company?.name || 'Natura Bliss'}. All rights reserved.`

    // Logo display component with fixed dimensions to eliminate CLS
    const LogoDisplay = () => {
        const logoUrl = businessInfo.logos?.website?.url;
        const displaySrc = logoUrl
            ? getOptimizedImageUrl(logoUrl, { width: 160, quality: 'auto' })
            : assets.logo;

        return (
            <img
                src={displaySrc}
                alt={`${businessInfo.company?.name || 'Natura Bliss'} Logo`}
                width="80"
                height="80"
                className="w-20 h-20 mb-4 object-contain brightness-0 invert"
                onError={(e) => {
                    e.target.src = assets.logo
                }}
            />
        );
    }

    return (
        <footer className="mt-12 bg-[#2F4220] text-[#F5F8F2]">
            {/* Vince-style Top Contact Info Strip */}
            <div className="border-b border-[#486530]">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs sm:text-sm">
                    <div className="flex items-start gap-3">
                        <FontAwesomeIcon icon={faPhone} className="text-[#B2C79E] w-4 mt-1 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">Call / WhatsApp</p>
                            <p className="text-[#D2DEC5] mt-0.5">{businessInfo.contact?.customerSupport?.phone || "+92 324 1572294"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <FontAwesomeIcon icon={faEnvelope} className="text-[#B2C79E] w-4 mt-1 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">Get in Touch</p>
                            <p className="text-[#D2DEC5] mt-0.5">{businessInfo.contact?.customerSupport?.email || "naturabliss@gmail.com"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[#B2C79E] w-4 mt-1 flex-shrink-0" />
                        <div>
                            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">Workshop</p>
                            <p className="text-[#D2DEC5] mt-0.5">{businessInfo.location?.displayAddress || "Chakwal, Punjab, Pakistan"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#8FAe72] mt-1.5 flex-shrink-0"></span>
                        <div>
                            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">Nationwide COD</p>
                            <p className="text-[#D2DEC5] mt-0.5">2–4 Business Days Across Pakistan</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
                {/* 4 Column Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

                    {/* Column 1: Brand */}
                    <div>
                        <LogoDisplay />
                        <p className="text-[#D2DEC5] text-sm leading-relaxed">
                            {businessInfo.company?.description || "Handmade organic skincare crafted from pure, natural ingredients — gentle on your skin and kind to the planet."}
                        </p>
                    </div>

                    {/* Column 2: Company Links */}
                    <div>
                        <h3 className="prata-regular text-white tracking-wider text-base mb-4">Company</h3>
                        <ul className="space-y-2.5 text-sm text-[#D2DEC5]">
                            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                            <li><Link to="/collection" className="hover:text-white transition-colors">All Products</Link></li>
                            <li><Link to="/blog" className="hover:text-white transition-colors">Research &amp; Blog</Link></li>
                            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: Collections */}
                    <div>
                        <h3 className="prata-regular text-white tracking-wider text-base mb-4">Collections</h3>
                        <ul className="space-y-2.5 text-sm text-[#D2DEC5]">
                            {COLLECTIONS.map(c => (
                                <li key={c.slug}>
                                    <Link to={`/collection/${c.slug}`} className="hover:text-white transition-colors">
                                        {c.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 4: Social Media */}
                    <div>
                        <h3 className="prata-regular text-white tracking-wider text-base mb-4">Follow Us</h3>
                        <div className="flex space-x-3">
                            {socialPlatforms.map((platform) => {
                                const socialUrl = businessInfo.socialMedia?.[platform.key]
                                const isActive = !!socialUrl

                                return (
                                    <a
                                        key={platform.key}
                                        href={isActive ? socialUrl : "#"}
                                        target={isActive ? "_blank" : "_self"}
                                        rel={isActive ? "noopener noreferrer" : ""}
                                        className={`w-10 h-10 rounded-full ${isActive ? "bg-[#587a3b] hover:bg-[#6e964b]" : "bg-[#3b5327] opacity-60 cursor-not-allowed"} text-white flex items-center justify-center transition-all hover:scale-110`}
                                        aria-label={platform.label}
                                        title={isActive ? `Follow us on ${platform.label}` : `${platform.label} link not set`}
                                        onClick={!isActive ? (e) => e.preventDefault() : undefined}
                                    >
                                        <FontAwesomeIcon icon={platform.icon} size="sm" />
                                    </a>
                                )
                            })}
                        </div>

                        <div className="mt-4 text-xs text-[#B2C79E]">
                            <p>
                                {Object.values(businessInfo.socialMedia || {}).filter(url => url).length > 0
                                    ? "Follow us for updates and promotions"
                                    : "Social links coming soon"
                                }
                            </p>
                        </div>
                    </div>

                </div>

                {/* Pakistan Express Delivery & Local Neighborhood Coverage Bar */}
                <div className="border-t border-[#486530] py-5 text-xs text-[#D2DEC5]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="inline-block w-2 h-2 rounded-full bg-[#8FAe72] flex-shrink-0"></span>
                            <span className="font-semibold text-white tracking-wide uppercase text-[11px]">Nationwide Express Delivery &amp; COD Coverage:</span>
                        </div>
                        <div className="leading-relaxed text-xs">
                            <strong className="text-white">Karachi</strong> &bull;{' '}
                            <strong className="text-white">Lahore</strong> &bull;{' '}
                            <strong className="text-white">Islamabad &amp; Rawalpindi</strong> &bull;{' '}
                            <strong className="text-white">Faisalabad</strong> &bull;{' '}
                            <strong className="text-white">Multan</strong> &bull;{' '}
                            <strong className="text-white">Peshawar</strong> &bull;{' '}
                            <strong className="text-white">Quetta</strong> &bull;{' '}
                            <strong className="text-white">Chakwal</strong> (Origin Workshop)
                        </div>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="border-t border-[#486530] pt-6">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                        <p className="text-[#D2DEC5] text-sm">
                            {copyrightText}
                        </p>
                        <p className="text-[#D2DEC5] text-xs sm:text-sm">
                            Developed by{' '}
                            <a
                                href="https://jawumitech.com"
                                target="_blank"
                                rel="noopener"
                                className="text-white font-medium underline underline-offset-4 hover:text-[#B2C79E] transition-colors"
                            >
                                Jawumitech
                            </a>
                        </p>
                        <p className="text-[#D2DEC5] text-sm">
                            Developed by{' '}
                            <a
                                href="https://jawumitech.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white font-semibold hover:underline"
                            >
                                Jawumitech
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer