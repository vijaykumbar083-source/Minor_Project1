
#include <iostream>
#include <string>
using namespace std;

double matchScore(string required[], int n,
                  string available[], int m) {
    int matched = 0;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {

            if (required[i] == available[j]) {
                matched++;
                break;
            }
        }
    }

    if (n == 0)
        return 100;

    return (double)matched / n * 100;
}

int main() {

    
    string resumeSkills[] = {
        "Java", "SQL", "MongoDB", "Python"
    };

    string resumeProjects[] = {
        "Java", "Backend", "Database"
    };

    string resumeDegree = "Computer Science";

    int experienceYears = 1;

    string resumeCertifications[] = {
        "Java", "Python"
    };


    string requiredSkills[] = {
        "Java", "SpringBoot", "SQL", "MongoDB"
    };

    string jobProjects[] = {
        "Java", "Backend", "Database"
    };

    string requiredDegree = "Computer Science";

    int requiredExperience = 2;

    string requiredCertifications[] = {
        "Java", "AWS"
    };

    // Calculate individual scores

    double skillScore = matchScore(
        requiredSkills, 4,
        resumeSkills, 4
    );

    double projectScore = matchScore(
        jobProjects, 3,
        resumeProjects, 3
    );

    double experienceScore;

    if (requiredExperience == 0) {
        experienceScore = 100;
    } else {
        experienceScore =
            (double)experienceYears / requiredExperience * 100;

        if (experienceScore > 100)
            experienceScore = 100;
    }

    double educationScore = 0;

    if (resumeDegree == requiredDegree) {
        educationScore = 100;
    }

    double certificationScore = matchScore(
        requiredCertifications, 2,
        resumeCertifications, 2
    );

    // Responsibility score (simple example)
    double responsibilityScore = 80;

    // Calculate final score

    double finalScore =
          skillScore * 0.35
        + projectScore * 0.20
        + experienceScore * 0.15
        + educationScore * 0.10
        + responsibilityScore * 0.10
        + certificationScore * 0.10;

    // Display results

    cout << "----- HIRE-RANK RESULT -----" << endl;

    cout << "Skill Score: "
         << skillScore << endl;

    cout << "Project Score: "
         << projectScore << endl;

    cout << "Experience Score: "
         << experienceScore << endl;

    cout << "Education Score: "
         << educationScore << endl;

    cout << "Responsibility Score: "
         << responsibilityScore << endl;

    cout << "Certification Score: "
         << certificationScore << endl;

    cout << "---------------------------" << endl;

    cout << "Final Resume Matching Score: "
         << finalScore << "/100" << endl;

    return 0;
}
