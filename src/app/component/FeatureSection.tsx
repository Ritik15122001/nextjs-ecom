import React from 'react';
import { Gift, Truck, Home } from 'lucide-react';

const ExclusiveFeatures = () => {
    return (
        <div className="exclusive-features">
            <div className="exclusive-features__container">
                <div className="exclusive-features__grid">
                    {/* Feature 1 - Exclusive Pricing */}
                    <div className="exclusive-features__card">
                        <div className="exclusive-features__icon">
                            <Gift size={24} className="exclusive-features__icon-svg" />
                        </div>
                        <div className="exclusive-features__content">
                            <h3 className="exclusive-features__title">Exclusive Pricing</h3>
                            <p className="exclusive-features__description">
                                Enjoy free delivery on orders above the minimum value.
                            </p>
                        </div>
                    </div>

                    {/* Feature 2 - Delivery */}
                    <div className="exclusive-features__card">
                        <div className="exclusive-features__icon">
                            <Truck size={24} className="exclusive-features__icon-svg" />
                        </div>
                        <div className="exclusive-features__content">
                            <h3 className="exclusive-features__title">Fast Delivery</h3>
                            <p className="exclusive-features__description">
                                Get your products delivered quickly and safely to your doorstep.
                            </p>
                        </div>
                    </div>

                    {/* Feature 3 - Hassle-Free Experience */}
                    <div className="exclusive-features__card">
                        <div className="exclusive-features__icon">
                            <Home size={24} className="exclusive-features__icon-svg" />
                        </div>
                        <div className="exclusive-features__content">
                            <h3 className="exclusive-features__title">Hassle-Free Shopping</h3>
                            <p className="exclusive-features__description">
                                Shop from the comfort of your home with a seamless experience.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExclusiveFeatures;
