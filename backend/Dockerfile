# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY ["AtourNajd.API.csproj", "./"]
RUN dotnet restore "AtourNajd.API.csproj"

COPY . .
RUN dotnet publish "AtourNajd.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime Stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

COPY --from=build /app/publish .

# إنشاء مجلد رفع الملفات
RUN mkdir -p wwwroot/uploads/products wwwroot/uploads/payments

ENTRYPOINT ["dotnet", "AtourNajd.API.dll"]
