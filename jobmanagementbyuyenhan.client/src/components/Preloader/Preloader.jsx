const Preloader = () => {
    return (
        <div className="preloader flex-column justify-center items-center">
            <img
                className="animate-pulse"
                src="/dist/img/AdminLTELogo.png"
                alt="AdminLTELogo"
                height={60}
                width={60}
            />
        </div>
    );
};

export default Preloader;
