// app/profile/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import ProductHeader from "../component/ProductHeader";
import Footer from "../component/Footer";
import MyProfile from "../component/MyProfile";
import {
  UserProfile,
  getUserProfile,
  updateUserProfile,
  createUserProfile,
} from "../services/api";
import { Loader2 } from "lucide-react"; // Loader icon

export default function ProfilePage() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const profile = await getUserProfile();
        setUserProfile(profile);
      } catch (err: any) {
        setError(err.message || "Failed to load user profile");
        console.error("Error fetching user profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserProfile();
  }, []);

  const handleBack = () => {
    console.log("Back to main account page");
    // Example: useRouter().push("/account");
  };

  const handleSaveProfile = async (updatedProfile: UserProfile) => {
    try {
      setIsSaving(true);
      setError(null);

      const isUpdate = userProfile && Object.keys(userProfile).length > 0;

      const profileData = {
        ...updatedProfile,
        dob: updatedProfile.dob
          ? new Date(updatedProfile.dob).toISOString()
          : updatedProfile.dob,
      };

      let savedProfile;
      if (isUpdate) {
        savedProfile = await updateUserProfile(profileData);
      } else {
        savedProfile = await createUserProfile(profileData);
      }

      setUserProfile(savedProfile);
      console.log("Profile saved successfully ✅");
    } catch (err: any) {
      setError(err.message || "Failed to save profile");
      console.error("Error saving profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Render full page only after loading completes
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Loader2 className="animate-spin" size={50} />
        <p style={{ marginTop: "10px" }}>Loading profile...</p>
      </div>
    );
  }

  return (
    <>
      {/* <ProductHeader /> */}

      <main>
        {error ? (
          <div>
            <p style={{ color: "red" }}>{error}</p>
            <button onClick={() => location.reload()}>Retry</button>
          </div>
        ) : userProfile ? (
          <MyProfile
            userProfile={userProfile}
            onBack={handleBack}
            onSaveProfile={handleSaveProfile}
            isSaving={isSaving}
          />
        ) : (
          <p>No profile data found.</p>
        )}
      </main>

      {/* <Footer /> */}
    </>
  );
}
