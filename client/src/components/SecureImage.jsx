import React, { useEffect, useState } from 'react';

const SecureImage = ({ src, alt, ...props }) => {
    const [imgUrl, setImgUrl] = useState('');
    useEffect(() => {
        const fetchImage = async () => {
            const token = localStorage.getItem('token');
            const response = await fetch(src, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const blob = await response.blob();
            setImgUrl(URL.createObjectURL(blob));
        };
        fetchImage();
        return () => { if (imgUrl) URL.revokeObjectURL(imgUrl); };
    }, [src, imgUrl]);
    return <img src={imgUrl} alt={alt} {...props} />;
};

export default SecureImage;