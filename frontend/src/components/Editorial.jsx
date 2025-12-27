import { useState, useRef, useEffect } from 'react';
import { Pause, Play, Volume2, VolumeX, Maximize2, Clock, Eye } from 'lucide-react';

const Editorial = ({ secureUrl, thumbnailUrl, duration }) => {
    console.log(secureUrl," ", thumbnailUrl, " ", duration);
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);   // state to track video is playing or not 
    const [currentTime, setCurrentTime] = useState(0);   // to track time completed
    const [isHovering, setIsHovering] = useState(false);   // to track hover
    const [volume, setVolume] = useState(0.7);   // volume control
    const [isMuted, setIsMuted] = useState(false);   // mute state

    // Format seconds to MM:SS
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const togglePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (videoRef.current) {
            videoRef.current.volume = newVolume;
        }
    };

    const handleFullscreen = () => {
        if (videoRef.current) {
            if (videoRef.current.requestFullscreen) {
                videoRef.current.requestFullscreen();
            } else if (videoRef.current.webkitRequestFullscreen) {
                videoRef.current.webkitRequestFullscreen();
            }
        }
    };

    // Update current time during playback
    useEffect(() => {
        const video = videoRef.current;
        
        const handleTimeUpdate = () => {
            if (video) setCurrentTime(video.currentTime);
        };
        
        if (video) {
            video.addEventListener('timeupdate', handleTimeUpdate);
            return () => video.removeEventListener('timeupdate', handleTimeUpdate);
        }
    }, []);

    // Set initial volume
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.volume = volume;
        }
    }, []);

    return (
        <div className="space-y-4">
            {/* Video Header */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className="badge badge-primary badge-lg">
                        <Eye className="w-3 h-3 mr-1" />
                        Editorial
                    </div>
                    <div className="flex items-center gap-1 text-sm text-base-content/70">
                        <Clock className="w-4 h-4" />
                        <span>{duration ? formatTime(duration) : '--:--'}</span>
                    </div>
                </div>
                <div className="text-sm text-base-content/70">
                    Official Solution
                </div>
            </div>

            {/* Video Container */}
            <div 
                className="relative w-full rounded-xl overflow-hidden shadow-xl bg-base-300"
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
            >
                {/* Video Element */}
                <video
                    ref={videoRef}
                    src={secureUrl}
                    poster={thumbnailUrl}
                    onClick={togglePlayPause}
                    className="w-full aspect-video bg-black cursor-pointer transition-all duration-200 hover:scale-[1.005]"
                />
                
                {/* Video Overlay (play button when paused) */}
                {!isPlaying && (
                    <div 
                        className="absolute inset-0 flex items-center justify-center bg-base-300/10 backdrop-blur-sm transition-opacity duration-300"
                        onClick={togglePlayPause}
                    >
                        <button
                            className="btn btn-primary btn-circle btn-lg shadow-2xl transform hover:scale-110 transition-transform"
                            aria-label="Play video"
                        >
                            <Play className="w-8 h-8 ml-1" />
                        </button>
                    </div>
                )}

                {/* Video Controls Overlay */}
                <div 
                    className={`absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/90 via-black/70 to-transparent p-4 transition-all duration-300 ${
                        isHovering || !isPlaying ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                >
                    {/* Progress Bar */}
                    <div className="mb-3">
                        <input
                            type="range"
                            min="0"
                            max={duration || 100}
                            value={currentTime}
                            onChange={(e) => {
                                if (videoRef.current) {
                                    videoRef.current.currentTime = Number(e.target.value);
                                    setCurrentTime(Number(e.target.value));
                                }
                            }}
                            className="range range-primary range-xs w-full cursor-pointer"
                        />
                    </div>

                    {/* Control Bar */}
                    <div className="flex items-center justify-between">
                        {/* Left Controls */}
                        <div className="flex items-center gap-3">
                            {/* Play/Pause Button */}
                            <button
                                onClick={togglePlayPause}
                                className="btn btn-primary btn-circle btn-sm shadow-lg"
                                aria-label={isPlaying ? "Pause" : "Play"}
                            >
                                {isPlaying ? (
                                    <Pause className="w-4 h-4" />
                                ) : (
                                    <Play className="w-4 h-4 ml-0.5" />
                                )}
                            </button>

                            {/* Volume Controls */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={toggleMute}
                                    className="btn btn-ghost btn-circle btn-sm"
                                    aria-label={isMuted ? "Unmute" : "Mute"}
                                >
                                    {isMuted ? (
                                        <VolumeX className="w-4 h-4" />
                                    ) : (
                                        <Volume2 className="w-4 h-4" />
                                    )}
                                </button>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.1"
                                    value={isMuted ? 0 : volume}
                                    onChange={handleVolumeChange}
                                    className="range range-xs w-20 cursor-pointer"
                                />
                            </div>

                            {/* Time Display */}
                            <div className="flex items-center gap-1 text-sm font-medium text-white">
                                <span>{formatTime(currentTime)}</span>
                                <span>/</span>
                                <span className="text-white/70">{duration ? formatTime(duration) : '--:--'}</span>
                            </div>
                        </div>

                        {/* Right Controls */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleFullscreen}
                                className="btn btn-ghost btn-circle btn-sm"
                                aria-label="Fullscreen"
                            >
                                <Maximize2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Video Status Indicator */}
                {isPlaying && (
                    <div className="absolute top-4 right-4">
                        <div className="badge badge-success badge-outline badge-sm">
                            LIVE
                        </div>
                    </div>
                )}
            </div>

            {/* Video Info */}
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="badge badge-outline">Video Solution</div>
                        <div className="badge badge-ghost">Official</div>
                    </div>
                    <p className="text-base-content/70">
                        Watch the step-by-step solution to understand the optimal approach
                    </p>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="tooltip" data-tip="Playback speed">
                        <select 
                            className="select select-bordered select-xs"
                            onChange={(e) => {
                                if (videoRef.current) {
                                    videoRef.current.playbackRate = parseFloat(e.target.value);
                                }
                            }}
                        >
                            <option value="0.5">0.5x</option>
                            <option value="0.75">0.75x</option>
                            <option value="1" selected>Normal</option>
                            <option value="1.25">1.25x</option>
                            <option value="1.5">1.5x</option>
                            <option value="2">2x</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Editorial;