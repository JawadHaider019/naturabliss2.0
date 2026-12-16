import React, { useRef, useState, useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { sanitizeSlickAria } from '../utils/slickAriaFix';
import { FaStar, FaQuoteLeft, FaTiktok, FaInstagram, FaFacebook, FaWhatsapp, FaGlobe } from 'react-icons/fa';
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import Title from '../components/Title';

const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api`;

const Testimonial = () => {
    const sliderRef = useRef(null);
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeSlide, setActiveSlide] = useState(0);

    // Fetch approved testimonials from backend
    const fetchTestimonials = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/testimonials`);
            if (!response.ok) throw new Error('Failed to fetch testimonials');
            const data = await response.json();

            // Filter only approved testimonials
            const approvedTestimonials = data.filter(testimonial => testimonial.status === 'approved');
            setTestimonials(approvedTestimonials);
        } catch (err) {
            console.error('Error fetching testimonials:', err);
            setError('Failed to load testimonials');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const sliderSettings = {
        dots: true,
        infinite: testimonials.length > 3,
        speed: 600,
        slidesToShow: Math.min(3, testimonials.length),
        slidesToScroll: 1,
        autoplay: testimonials.length > 3,
        autoplaySpeed: 6000,
        arrows: false,
        accessibility: false,
        onInit: sanitizeSlickAria,
        onReInit: sanitizeSlickAria,
        afterChange: (current, next) => {
            setActiveSlide(next);
            sanitizeSlickAria();
        },
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: Math.min(2, testimonials.length),
                    slidesToScroll: 1,
                    infinite: testimonials.length > 2,
                }
            },
            {
                breakpoint: 640,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    infinite: testimonials.length > 1,
                }
            }
        ],
        appendDots: dots => (
            <div className="mt-6">
                <ul className="flex justify-center items-center gap-1.5 m-0 p-0">{dots}</ul>
            </div>
        ),
        customPaging: i => (
            <button
                type="button"
                className="p-1.5 inline-flex items-center justify-center focus:outline-none"
                aria-label={`Go to testimonial ${i + 1}`}
            >
                <span className="w-2 h-2 rounded-full bg-[#B2C79E] transition-all duration-200 hover:bg-[#587a3b] block" />
            </button>
        )
    };

    const getPlatformInfo = (platform) => {
        switch (platform?.toLowerCase()) {
            case 'tiktok':
                return { label: 'TikTok', icon: <FaTiktok className="text-black text-xs" />, bg: 'bg-neutral-100 text-neutral-800' };
            case 'instagram':
                return { label: 'Instagram', icon: <FaInstagram className="text-pink-600 text-xs" />, bg: 'bg-pink-50 text-pink-700' };
            case 'facebook':
                return { label: 'Facebook', icon: <FaFacebook className="text-blue-600 text-xs" />, bg: 'bg-blue-50 text-blue-700' };
            case 'whatsapp':
                return { label: 'WhatsApp', icon: <FaWhatsapp className="text-green-600 text-xs" />, bg: 'bg-green-50 text-green-700' };
            default:
                return { label: 'Verified Buyer', icon: <FaGlobe className="text-emerald-600 text-xs" />, bg: 'bg-emerald-50 text-emerald-800' };
        }
    };

    if (loading) {
        return (
            <div className="relative my-14 px-4 sm:px-10 lg:px-20 max-w-6xl mx-auto">
                <div className="py-2 text-center text-2xl md:text-3xl mb-8">
                    <Title text1={'CUSTOMER'} text2={'TESTIMONIALS'} />
                </div>
                <div className="flex justify-center items-center py-16">
                    <div className="animate-spin rounded-full h-10 w-10 border-2 border-black border-t-transparent"></div>
                </div>
            </div>
        );
    }

    if (error || testimonials.length === 0) {
        return null;
    }

    return (
        <section className="relative my-14 py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
            {/* Soft Olive Radial Glow on White Background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] sm:w-[760px] h-[280px] sm:h-[360px] rounded-full bg-[#587a3b]/15 blur-3xl"
            />
            <div className="relative z-10 max-w-[1440px] mx-auto">
                {/* Header Title */}
                <div className="text-center mb-8 sm:mb-10">
                    <Title text1={'WHAT OUR'} text2={'CUSTOMERS SAY'} />
                    <p className="text-xs sm:text-sm text-gray-600 font-normal px-4 max-w-xl mx-auto">
                        Discover genuine stories and experiences shared by our valued customers across Pakistan.
                    </p>
                </div>

                {/* Testimonial Cards Carousel */}
                <div className="relative group testimonial-slider">
                    {testimonials.length > 1 && (
                        <>
                            <button
                                aria-label="Previous Testimonial"
                                onClick={() => sliderRef.current?.slickPrev()}
                                className="hidden sm:flex absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-[#D2DEC5] shadow-md items-center justify-center text-[#3b5327] hover:text-white hover:bg-[#587a3b] hover:border-[#587a3b] transition-all duration-200 cursor-pointer"
                            >
                                <IoIosArrowBack size={18} className="relative right-0.5" />
                            </button>

                            <button
                                aria-label="Next Testimonial"
                                onClick={() => sliderRef.current?.slickNext()}
                                className="hidden sm:flex absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-[#D2DEC5] shadow-md items-center justify-center text-[#3b5327] hover:text-white hover:bg-[#587a3b] hover:border-[#587a3b] transition-all duration-200 cursor-pointer"
                            >
                                <IoIosArrowForward size={18} className="relative left-0.5" />
                            </button>
                        </>
                    )}

                    <Slider ref={sliderRef} {...sliderSettings}>
                        {testimonials.map((testimonial, index) => {
                            const platform = getPlatformInfo(testimonial.platform);
                            const ratingCount = Math.min(5, Math.max(1, Number(testimonial.rating) || 5));

                            return (
                                <div key={testimonial._id || index} className="px-2 sm:px-3 outline-none h-full">
                                    <div className="bg-white border border-[#E8EFE2] rounded-2xl p-6 shadow-[0_8px_30px_rgba(88,122,59,0.08)] hover:shadow-[0_12px_36px_rgba(88,122,59,0.14)] transition-shadow h-full flex flex-col justify-between min-h-[220px]">
                                        <div>
                                            {/* 5-Star Rating & Quote Icon */}
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-1">
                                                    {[...Array(ratingCount)].map((_, i) => (
                                                        <FaStar key={i} className="text-amber-400 text-sm" />
                                                    ))}
                                                </div>
                                                <FaQuoteLeft className="text-[#D2DEC5] text-xl" />
                                            </div>

                                            {/* Quote Text */}
                                            <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">
                                                &ldquo;{testimonial.content}&rdquo;
                                            </p>
                                        </div>

                                        {/* Author and Platform info */}
                                        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                                            <span className="font-semibold text-[#17220E] text-sm truncate">
                                                {testimonial.name || 'Verified Customer'}
                                            </span>
                                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-gray-100 flex-shrink-0 ${platform.bg}`}>
                                                {platform.icon}
                                                <span>{platform.label}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </Slider>
                </div>
            </div>
            <style>{`
              .testimonial-slider .slick-track { display: flex !important; }
              .testimonial-slider .slick-slide { height: inherit !important; }
              .testimonial-slider .slick-slide > div { height: 100%; }
              .testimonial-slider .slick-dots li.slick-active span {
                width: 1.5rem !important;
                background-color: #587a3b !important;
              }
            `}</style>
        </section>
    );
};

export default Testimonial;
