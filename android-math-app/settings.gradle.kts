// Math Lift-Off for Android: a small native app that shows the same lessons as
// the Windows app (built from ../windows-math-app) in a WebView.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "MathLiftOff"
include(":app")
